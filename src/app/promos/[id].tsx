import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { promotionsApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function PromoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const { t, locale } = useI18n();

  const { data: promo, isLoading, isError, refetch } = useQuery({
    queryKey: ['promotion', id],
    queryFn: () => promotionsApi.get(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }
  if (isError || !promo) {
    return <ErrorState message="Promotion introuvable." onRetry={() => void refetch()} />;
  }

  const fmt = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const ended = new Date(`${promo.endDate}T23:59:59Z`) < new Date();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {promo.imageUrl ? (
        <Image source={{ uri: promo.imageUrl }} style={styles.image} contentFit="cover" />
      ) : null}

      <ThemedView style={styles.badgeRow}>
        <ThemedView
          type="backgroundElement"
          style={[styles.badge, ended && { backgroundColor: theme.destructive }]}>
          <ThemedText type="small" style={ended ? { color: theme.onPrimary } : undefined}>
            {ended
              ? t('promos.ended')
              : t('promos.valid_until', {
                  date: fmt.format(new Date(`${promo.endDate}T00:00:00Z`)),
                })}
          </ThemedText>
        </ThemedView>
        {promo.code ? (
          <ThemedView type="backgroundElement" style={styles.badge}>
            <ThemedText type="small">
              {t('promos.code')} {promo.code}
            </ThemedText>
          </ThemedView>
        ) : null}
      </ThemedView>

      <ThemedText type="title" style={styles.title}>
        {promo.title}
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        {promo.place.name} — {promo.place.address}
      </ThemedText>

      {promo.description ? (
        <ThemedText themeColor="textSecondary" style={styles.description}>
          {promo.description}
        </ThemedText>
      ) : null}

      <ThemedText type="small" themeColor="textSecondary">
        {fmt.format(new Date(`${promo.startDate}T00:00:00Z`))} —{' '}
        {fmt.format(new Date(`${promo.endDate}T00:00:00Z`))}
      </ThemedText>

      <ThemedView style={styles.action}>
        <Button
          variant="outline"
          onPress={() =>
            router.push({ pathname: '/place/[slug]', params: { slug: promo.place.slug } })
          }>
          {t('promos.see_place')}
        </Button>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.four, gap: Spacing.two },
  image: {
    width: '100%',
    height: 190,
    borderRadius: Spacing.three,
    marginBottom: Spacing.two,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.four,
  },
  title: { fontSize: 26, lineHeight: 32, marginTop: Spacing.one },
  description: { lineHeight: 20, marginTop: Spacing.two },
  action: { alignItems: 'flex-start', marginTop: Spacing.three, backgroundColor: 'transparent' },
});
