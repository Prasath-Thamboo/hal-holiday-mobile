import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlaceCard } from '@/components/place-card';
import { PlaceMap } from '@/components/place-map';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TypeFilterChips } from '@/components/type-filter-chips';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { placesApi } from '@/lib/api';
import type { PlaceType } from '@/lib/types';

const LIMIT = 20;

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

function PlaceListView({ types }: { types: PlaceType[] }) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['places', types],
    queryFn: ({ pageParam }) =>
      placesApi.list({ page: pageParam, limit: LIMIT, types: types.length ? types : undefined }),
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

function PlaceMapView({ types }: { types: PlaceType[] }) {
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

  const { data, isLoading } = useQuery({
    queryKey: ['places-nearby', coords, types],
    queryFn: () =>
      placesApi.nearby({
        lat: coords!.latitude,
        lng: coords!.longitude,
        radius: 5000,
        types: types.length ? types : undefined,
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

  return <PlaceMap places={data ?? []} userLocation={coords} />;
}

export default function BrowseScreen() {
  const insets = useSafeAreaInsets();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [types, setTypes] = useState<PlaceType[]>([]);

  function toggleType(type: PlaceType) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText type="subtitle">Rechercher</ThemedText>
        <ThemedView style={styles.segmentRow}>
          <SegmentButton label="Liste" active={viewMode === 'list'} onPress={() => setViewMode('list')} />
          <SegmentButton label="Carte" active={viewMode === 'map'} onPress={() => setViewMode('map')} />
        </ThemedView>
        <TypeFilterChips selected={types} onToggle={toggleType} />
      </ThemedView>

      {viewMode === 'list' ? <PlaceListView types={types} /> : <PlaceMapView types={types} />}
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
