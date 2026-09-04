import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Switch } from 'react-native';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usersApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { AdminUserAccount, UserRole } from '@/lib/types';

function UserRow({
  account,
  currentUserId,
  onToggleRole,
  onToggleStatus,
}: {
  account: AdminUserAccount;
  currentUserId: string;
  onToggleRole: (account: AdminUserAccount) => void;
  onToggleStatus: (account: AdminUserAccount, isActive: boolean) => void;
}) {
  const theme = useTheme();
  const { t } = useI18n();
  const isSelf = account.id === currentUserId;

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <ThemedView style={styles.rowInfo}>
        <ThemedText type="smallBold">{account.email}</ThemedText>
        <ThemedText themeColor="textSecondary" type="small">
          {account.role === 'admin' ? t('admin.role_admin') : t('admin.role_user')}
          {!account.isActive ? ` · ${t('admin.disabled')}` : ''}
        </ThemedText>
      </ThemedView>

      {isSelf ? (
        <ThemedText themeColor="textSecondary" type="small">
          {t('admin.you')}
        </ThemedText>
      ) : (
        <ThemedView style={styles.rowActions}>
          <Pressable onPress={() => onToggleRole(account)} hitSlop={8}>
            <ThemedText type="small" style={{ color: theme.primary }}>
              {account.role === 'admin' ? t('admin.demote') : t('admin.promote')}
            </ThemedText>
          </Pressable>
          <Switch
            value={account.isActive}
            onValueChange={(value) => onToggleStatus(account, value)}
            trackColor={{ true: theme.primary }}
            thumbColor={theme.onPrimary}
          />
        </ThemedView>
      )}
    </ThemedView>
  );
}

function CreateUserForm({ onCreated }: { onCreated: () => void }) {
  const theme = useTheme();
  const { t } = useI18n();
  const { accessToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () => usersApi.create({ email: email.trim(), password }, accessToken!),
    onSuccess: () => {
      setEmail('');
      setPassword('');
      setError(null);
      onCreated();
    },
    onError: (err: Error) => setError(err.message),
  });

  return (
    <ThemedView style={styles.createForm}>
      <ThemedText type="smallBold">{t('admin.user_new')}</ThemedText>
      <Input
        value={email}
        onChangeText={setEmail}
        placeholder={t('admin.user_email_ph')}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Input
        value={password}
        onChangeText={setPassword}
        placeholder={t('admin.user_pw_ph')}
        secureTextEntry
      />
      {error ? (
        <ThemedText type="small" style={{ color: theme.destructive }}>
          {error}
        </ThemedText>
      ) : null}
      <Button
        variant="outline"
        loading={createMutation.isPending}
        onPress={() => void createMutation.mutate()}>
        {t('admin.create')}
      </Button>
    </ThemedView>
  );
}

export default function AdminUsersScreen() {
  const { accessToken, user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => usersApi.list(accessToken!),
    enabled: !!accessToken,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) =>
      usersApi.updateRole(id, role, accessToken!),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersApi.updateStatus(id, isActive, accessToken!),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  function handleToggleRole(account: AdminUserAccount) {
    const nextRole: UserRole = account.role === 'admin' ? 'user' : 'admin';
    Alert.alert(
      nextRole === 'admin' ? t('admin.promote_title') : t('admin.demote_title'),
      account.email,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('admin.confirm'),
          onPress: () => roleMutation.mutate({ id: account.id, role: nextRole }),
        },
      ],
    );
  }

  return (
    <ThemedView style={styles.container}>
      <CreateUserForm onCreated={() => void queryClient.invalidateQueries({ queryKey: ['admin-users'] })} />

      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message={t('admin.users_load_error')} onRetry={() => void refetch()} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <UserRow
              account={item}
              currentUserId={currentUser!.id}
              onToggleRole={handleToggleRole}
              onToggleStatus={(account, isActive) => statusMutation.mutate({ id: account.id, isActive })}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  spinner: {
    marginTop: Spacing.five,
  },
  createForm: {
    padding: Spacing.three,
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
    backgroundColor: 'transparent',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: 'transparent',
  },
});
