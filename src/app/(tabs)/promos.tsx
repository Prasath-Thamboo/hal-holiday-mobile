import { useInfiniteQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { promotionsApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import type { Promotion } from '@/lib/types';

const LIMIT = 12;

function PromoRow({ promo, locale }: { promo: Promotion; locale: string }) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();
  const until = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(
    new Date(`${promo.endDate}T00:00:00Z`),
  );

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/promos/[id]', params: { id: promo.id } })}>
      <ThemedView type="backgroundElement" style={styles.card}>
        {promo.imageUrl ? (
          <Image source={{ uri: promo.imageUrl }} style={styles.image} contentFit="cover" />
        ) : (
          <ThemedView style={[styles.image, styles.imagePlaceholder]}>
            <ThemedText type="title" style={{ color: theme.textSecondary }}>
              %
            </ThemedText>
          </ThemedView>
        )}
        <ThemedView style={styles.cardBody}>
          <ThemedText type="smallBold">{promo.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {promo.place.name} · {promo.place.arrondissement}e
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('promos.valid_until', { date: until })}
            {promo.code ? `  ·  ${t('promos.code')} ${promo.code}` : ''}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </Pressable>
  );
}

export default function PromosScreen() {
  const insets = useSafeAreaInsets();
  const { t, locale } = useI18n();

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['promotions'],
      queryFn: ({ pageParam }) => promotionsApi.list({ page: pageParam, limit: LIMIT }),
      initialPageParam: 1,
      getNextPageParam: (last) =>
        last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
    });

  const promos = data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <ThemedView style={styles.container}>
      <ThemedView
        style={[styles.header, { paddingTop: insets.top + WebTopBarInset + Spacing.three }]}>
        <ThemedText type="subtitle">{t('promos.title')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t('promos.subtitle')}
        </ThemedText>
      </ThemedView>

      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message="Impossible de charger les promos." onRetry={() => void refetch()} />
      ) : (
        <FlatList
          data={promos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PromoRow promo={item} locale={locale} />}
          contentContainerStyle={styles.list}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (hasNextPage) void fetchNextPage();
          }}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              {t('promos.none')}
            </ThemedText>
          }
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator style={styles.spinner} /> : null
          }
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: 2,
  },
  list: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  card: { borderRadius: Spacing.three, overflow: 'hidden' },
  image: { width: '100%', height: 150 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: Spacing.three, gap: 2, backgroundColor: 'transparent' },
  spinner: { marginTop: Spacing.four },
  empty: { textAlign: 'center', marginTop: Spacing.six },
});
