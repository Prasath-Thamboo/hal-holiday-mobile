import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Switch } from 'react-native';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { promotionsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { ApiError, type Promotion } from '@/lib/types';

export default function AdminPromosScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const qc = useQueryClient();
  const { t } = useI18n();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-promotions'],
    queryFn: () => promotionsApi.adminList(accessToken!, { limit: 100 }),
    enabled: !!accessToken,
  });

  const toggle = useMutation({
    mutationFn: (id: string) => promotionsApi.toggleActive(id, accessToken!),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin-promotions'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => promotionsApi.remove(id, accessToken!),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin-promotions'] }),
    onError: (err) =>
      Alert.alert(t('common.error'), err instanceof ApiError ? err.message : t('common.error')),
  });

  function confirmDelete(promo: Promotion) {
    Alert.alert(t('admin.delete_promo_title'), t('admin.delete_promo_msg', { title: promo.title }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('admin.delete'), style: 'destructive', onPress: () => remove.mutate(promo.id) },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <Button onPress={() => router.push('/admin/promos/new')}>{t('admin.promo_new')}</Button>

      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message={t('admin.promos_load_error')} onRetry={() => void refetch()} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {data?.data.map((promo) => (
            <ThemedView key={promo.id} type="backgroundElement" style={styles.row}>
              <Pressable
                style={styles.rowInfo}
                onPress={() =>
                  router.push({ pathname: '/admin/promos/[id]', params: { id: promo.id } })
                }>
                <ThemedText type="smallBold">{promo.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {promo.place.name} · {promo.startDate} → {promo.endDate}
                </ThemedText>
              </Pressable>
              <Switch
                value={promo.active}
                onValueChange={() => toggle.mutate(promo.id)}
                trackColor={{ true: theme.primary }}
                thumbColor={theme.onPrimary}
              />
              <Pressable onPress={() => confirmDelete(promo)} hitSlop={8}>
                <ThemedText style={{ color: theme.destructive }}>✕</ThemedText>
              </Pressable>
            </ThemedView>
          ))}
          {data?.data.length === 0 ? (
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              {t('admin.promos_empty')}
            </ThemedText>
          ) : null}
        </ScrollView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.four, gap: Spacing.three },
  spinner: { marginTop: Spacing.four },
  list: { gap: Spacing.two },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  rowInfo: { flex: 1, gap: 2, backgroundColor: 'transparent' },
  empty: { textAlign: 'center', marginTop: Spacing.five },
});
