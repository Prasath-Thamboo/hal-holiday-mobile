import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { tripsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { dayCount, formatDateRange } from '@/lib/trip';
import { ApiError } from '@/lib/types';

function todayISO(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export default function SejourScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const { t, locale } = useI18n();
  const { user, accessToken, isLoading } = useAuth();
  const qc = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO(2));
  const [error, setError] = useState<string | null>(null);

  const { data: trips, isLoading: loadingTrips, isError, refetch } = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsApi.list(accessToken!),
    enabled: !!accessToken,
  });

  const create = useMutation({
    mutationFn: () =>
      tripsApi.create({ title: title.trim(), startDate, endDate }, accessToken!),
    onSuccess: (trip) => {
      void qc.invalidateQueries({ queryKey: ['trips'] });
      setShowForm(false);
      setTitle('');
      router.push({ pathname: '/sejour/[id]', params: { id: trip.id } });
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : t('common.error')),
  });

  if (isLoading) return null;

  if (!user) {
    return (
      <ThemedView
        style={[styles.container, styles.centered, { paddingTop: insets.top + WebTopBarInset }]}>
        <ThemedText type="subtitle">{t('planning.title')}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.centerText}>
          {t('planning.sign_in')}
        </ThemedText>
        <Button onPress={() => router.push('/auth/login')}>{t('planning.sign_in_cta')}</Button>
      </ThemedView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + WebTopBarInset + Spacing.four },
      ]}>
      <ThemedView style={styles.header}>
        <ThemedText type="subtitle">{t('planning.title')}</ThemedText>
        {!showForm ? (
          <Button onPress={() => setShowForm(true)}>{t('planning.new_trip')}</Button>
        ) : null}
      </ThemedView>

      {showForm ? (
        <ThemedView type="backgroundElement" style={styles.formCard}>
          <ThemedText type="smallBold">{t('planning.trip_title')}</ThemedText>
          <Input
            value={title}
            onChangeText={setTitle}
            placeholder={t('planning.trip_title_placeholder')}
          />

          <ThemedText type="smallBold">{t('planning.start_date')}</ThemedText>
          <Input
            value={startDate}
            onChangeText={setStartDate}
            placeholder="2026-05-01"
            autoCapitalize="none"
          />
          <ThemedText type="smallBold">{t('planning.end_date')}</ThemedText>
          <Input
            value={endDate}
            onChangeText={setEndDate}
            placeholder="2026-05-04"
            autoCapitalize="none"
          />

          {error ? (
            <ThemedText type="small" style={{ color: theme.destructive }}>
              {error}
            </ThemedText>
          ) : null}

          <ThemedView style={styles.formActions}>
            <Button
              onPress={() => {
                setError(null);
                if (!title.trim()) {
                  setError(t('planning.trip_title'));
                  return;
                }
                create.mutate();
              }}
              loading={create.isPending}>
              {t('planning.create')}
            </Button>
            <Button variant="ghost" onPress={() => setShowForm(false)}>
              {t('planning.cancel')}
            </Button>
          </ThemedView>
        </ThemedView>
      ) : null}

      {loadingTrips ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message={t('planning.trips_load_error')} onRetry={() => void refetch()} />
      ) : trips && trips.length === 0 && !showForm ? (
        <ThemedText themeColor="textSecondary" style={styles.centerText}>
          {t('planning.no_trips')}
        </ThemedText>
      ) : (
        <ThemedView style={styles.list}>
          {trips?.map((trip) => (
            <Pressable
              key={trip.id}
              onPress={() =>
                router.push({ pathname: '/sejour/[id]', params: { id: trip.id } })
              }>
              <ThemedView type="backgroundElement" style={styles.tripCard}>
                <ThemedText type="smallBold">{trip.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {formatDateRange(trip.startDate, trip.endDate, locale)} ·{' '}
                  {t('planning.days', { n: dayCount(trip.startDate, trip.endDate) })} ·{' '}
                  {t('planning.places', { n: trip.itemCount })}
                </ThemedText>
              </ThemedView>
            </Pressable>
          ))}
        </ThemedView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  centerText: { textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  formCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  formActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
    backgroundColor: 'transparent',
  },
  spinner: { marginTop: Spacing.four },
  list: { gap: Spacing.two, backgroundColor: 'transparent' },
  tripCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: 2,
  },
});
