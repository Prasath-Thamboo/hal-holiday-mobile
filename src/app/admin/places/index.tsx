import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet } from 'react-native';

import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { adminPlacesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { Place } from '@/lib/types';

const LIMIT = 20;

function PlaceRow({ place, onDelete }: { place: Place; onDelete: (place: Place) => void }) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();

  return (
    <Pressable onPress={() => router.push(`/admin/places/${place.id}`)}>
      <ThemedView type="backgroundElement" style={styles.row}>
        <ThemedView style={styles.rowInfo}>
          <ThemedText type="smallBold">{place.name}</ThemedText>
          <ThemedText themeColor="textSecondary" type="small">
            {place.address}
          </ThemedText>
          <ThemedText
            type="small"
            style={{ color: place.published ? theme.primary : theme.destructive }}>
            {place.published ? t('admin.published') : t('admin.draft')}
          </ThemedText>
        </ThemedView>
        <Pressable onPress={() => onDelete(place)} hitSlop={8}>
          <ThemedText style={{ color: theme.destructive }}>{t('admin.delete')}</ThemedText>
        </Pressable>
      </ThemedView>
    </Pressable>
  );
}

export default function AdminPlacesScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['admin-places'],
      queryFn: ({ pageParam }) => adminPlacesApi.list({ page: pageParam, limit: LIMIT }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.meta.page < lastPage.meta.totalPages ? lastPage.meta.page + 1 : undefined,
    });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminPlacesApi.remove(id, accessToken!),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin-places'] }),
  });

  function handleDelete(place: Place) {
    Alert.alert(t('admin.delete_place_title'), place.name, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('admin.delete'),
        style: 'destructive',
        onPress: () => deleteMutation.mutate(place.id),
      },
    ]);
  }

  const places = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <Button onPress={() => router.push('/admin/places/new')}>{t('admin.place_new')}</Button>
      </ThemedView>

      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message={t('admin.places_load_error')} onRetry={() => void refetch()} />
      ) : (
        <FlatList
          data={places}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PlaceRow place={item} onDelete={handleDelete} />}
          contentContainerStyle={styles.listContent}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (hasNextPage) void fetchNextPage();
          }}
          ListEmptyComponent={
            <ThemedView style={styles.centered}>
              <ThemedText themeColor="textSecondary">{t('admin.places_empty')}</ThemedText>
            </ThemedView>
          }
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={styles.footerSpinner} /> : null}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: Spacing.three,
  },
  spinner: {
    marginTop: Spacing.five,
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
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  footerSpinner: {
    marginVertical: Spacing.three,
  },
});
