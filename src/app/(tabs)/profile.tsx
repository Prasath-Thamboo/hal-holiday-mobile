import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';

export default function ProfileScreen() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { t } = useI18n();

  if (isLoading) return null;

  if (!user) {
    return (
      <ThemedView style={[styles.container, styles.centered, { paddingTop: insets.top + WebTopBarInset }]}>
        <ThemedText type="subtitle">{t('profile.title')}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.hint}>
          {t('profile.sign_in_hint')}
        </ThemedText>
        <ThemedView style={styles.buttonGroup}>
          <Button onPress={() => router.push('/auth/login')}>{t('profile.sign_in')}</Button>
          <Button variant="outline" onPress={() => router.push('/auth/register')}>
            {t('profile.create_account')}
          </Button>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + WebTopBarInset + Spacing.five }]}>
      <ThemedText type="subtitle">{t('profile.title')}</ThemedText>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">{t('profile.email')}</ThemedText>
        <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
        <ThemedText type="smallBold" style={styles.roleLabel}>
          {t('profile.role')}
        </ThemedText>
        <ThemedView
          style={[
            styles.roleBadge,
            { backgroundColor: user.role === 'admin' ? `${theme.terracotta}26` : theme.background },
          ]}>
          <ThemedText
            type="small"
            style={{ color: user.role === 'admin' ? theme.terracotta : theme.textSecondary }}>
            {user.role === 'admin' ? t('profile.role_admin') : t('profile.role_user')}
          </ThemedText>
        </ThemedView>
      </ThemedView>

      <Button variant="outline" onPress={() => router.push('/favorites')}>
        {t('profile.favorites')}
      </Button>

      <Button variant="outline" onPress={() => router.push('/account')}>
        {t('profile.manage_account')}
      </Button>

      {user.role === 'admin' ? (
        <Button onPress={() => router.push('/admin')}>{t('profile.admin')}</Button>
      ) : null}

      <Button variant="outline" onPress={() => void logout()}>
        {t('profile.logout')}
      </Button>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    textAlign: 'center',
  },
  buttonGroup: {
    width: '100%',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: 2,
  },
  roleLabel: {
    marginTop: Spacing.two,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.four,
  },
});
