import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { adminPlacesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';

function StatCard({ label, value, color }: { label: string; value: number; color?: ThemeColor }) {
  const theme = useTheme();
  return (
    <ThemedView type="backgroundElement" style={styles.statCard}>
      <ThemedText type="title" style={[styles.statValue, color && { color: theme[color] }]}>
        {value}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{label}</ThemedText>
    </ThemedView>
  );
}

export default function AdminHomeScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminPlacesApi.stats(accessToken!),
    enabled: !!accessToken,
  });

  return (
    <ThemedView style={styles.container}>
      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message={t('admin.stats_error')} onRetry={() => void refetch()} />
      ) : (
        <ThemedView style={styles.statsRow}>
          <StatCard label={t('admin.stat_published')} value={data!.published} color="primary" />
          <StatCard label={t('admin.stat_drafts')} value={data!.drafts} color="terracotta" />
          <StatCard label={t('admin.stat_total')} value={data!.total} />
        </ThemedView>
      )}

      <ThemedView style={styles.menu}>
        <Button onPress={() => router.push('/admin/places')}>{t('admin.manage_places')}</Button>
        <Button variant="outline" onPress={() => router.push('/admin/promos')}>
          {t('admin.manage_promos')}
        </Button>
        <Button variant="outline" onPress={() => router.push('/admin/users')}>
          {t('admin.manage_users')}
        </Button>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.five,
  },
  spinner: {
    marginTop: Spacing.five,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  statCard: {
    flex: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.half,
  },
  statValue: {
    fontSize: 32,
    lineHeight: 36,
  },
  menu: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
});
