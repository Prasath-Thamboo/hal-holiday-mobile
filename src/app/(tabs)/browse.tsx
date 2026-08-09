import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { PlaceCard } from '@/components/place-card';
import { PlaceMap } from '@/components/place-map';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TypeFilterChips } from '@/components/type-filter-chips';
import { Input } from '@/components/ui/input';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { placesApi } from '@/lib/api';
import type { PlaceType } from '@/lib/types';

const LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 400;

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.segmentButtonWrap}>
      <ThemedView
        type={active ? 'primary' : 'backgroundElement'}
        style={styles.segmentButton}>
        <ThemedText type="smallBold" style={{ color: active ? theme.onPrimary : theme.text }}>
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function PlaceListView({ types, search }: { types: PlaceType[]; search: string }) {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['places', types, search],
      queryFn: ({ pageParam }) =>
        placesApi.list({
          page: pageParam,
          limit: LIMIT,
          types: types.length ? types : undefined,
          search: search || undefined,
        }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.meta.page < lastPage.meta.totalPages ? lastPage.meta.page + 1 : undefined,
    });

  const places = data?.pages.flatMap((page) => page.data) ?? [];

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (isError) {
    return <ErrorState message="Impossible de charger les lieux." onRetry={() => void refetch()} />;
  }

  return (
    <FlatList
      data={places}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PlaceCard place={item} />}
      contentContainerStyle={styles.listContent}
      onEndReachedThreshold={0.5}
      onEndReached={() => {
        if (hasNextPage) void fetchNextPage();
      }}
      ListEmptyComponent={
        <ThemedView style={styles.centered}>
          <ThemedText themeColor="textSecondary">Aucun lieu trouvé.</ThemedText>
        </ThemedView>
      }
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={styles.footerSpinner} /> : null}
    />
  );
}

function PlaceMapView({ types, search }: { types: PlaceType[]; search: string }) {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    })();
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['places-nearby', coords, types, search],
    queryFn: () =>
      placesApi.nearby({
        lat: coords!.latitude,
        lng: coords!.longitude,
        radius: 20000,
        types: types.length ? types : undefined,
        search: search || undefined,
      }),
    enabled: !!coords,
  });

  if (permissionDenied) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText themeColor="textSecondary" style={styles.centerText}>
          Autorisez la localisation pour voir les lieux sur la carte.
        </ThemedText>
      </ThemedView>
    );
  }

  if (!coords || isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (isError) {
    return <ErrorState message="Impossible de charger les lieux à proximité." onRetry={() => void refetch()} />;
  }

  return <PlaceMap places={data ?? []} userLocation={coords} />;
}

export default function BrowseScreen() {
  const insets = useSafeAreaInsets();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [types, setTypes] = useState<PlaceType[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  function toggleType(type: PlaceType) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={[styles.header, { paddingTop: insets.top + WebTopBarInset + Spacing.three }]}>
        <ThemedText type="subtitle">Rechercher</ThemedText>
        <Input
          placeholder="Nom ou adresse…"
          value={searchInput}
          onChangeText={setSearchInput}
          autoCapitalize="none"
          returnKeyType="search"
        />
        <ThemedView style={styles.segmentRow}>
          <SegmentButton label="Liste" active={viewMode === 'list'} onPress={() => setViewMode('list')} />
          <SegmentButton label="Carte" active={viewMode === 'map'} onPress={() => setViewMode('map')} />
        </ThemedView>
        <TypeFilterChips selected={types} onToggle={toggleType} />
      </ThemedView>

      {viewMode === 'list' ? (
        <PlaceListView types={types} search={search} />
      ) : (
        <PlaceMapView types={types} search={search} />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  segmentButtonWrap: {
    flex: 1,
  },
  segmentButton: {
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.two,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  centerText: {
    textAlign: 'center',
  },
  footerSpinner: {
    marginVertical: Spacing.three,
  },
});
