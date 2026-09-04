import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { MapFilters, type MapSubType } from '@/components/map-filters';
import { PlaceCard } from '@/components/place-card';
import { PlaceDetailSheet } from '@/components/place-detail-sheet';
import { PlaceMap } from '@/components/place-map';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TypeFilterChips } from '@/components/type-filter-chips';
import { Input } from '@/components/ui/input';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { placesApi } from '@/lib/api';
import type { NearbyPlace, PlaceCategory, PlaceType } from '@/lib/types';

const LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 400;
const PARIS = { latitude: 48.8566, longitude: 2.3522 };

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function subtypesToQuery(subtypes: Set<MapSubType>): {
  types?: PlaceType[];
  categories?: PlaceCategory[];
} {
  if (subtypes.size === 0) return {};
  const types = new Set<PlaceType>();
  const categories = new Set<PlaceCategory>();
  for (const s of subtypes) {
    if (s === 'mosque' || s === 'restaurant') types.add(s);
    else {
      types.add('activity');
      categories.add(s);
    }
  }
  return {
    types: [...types],
    categories: categories.size ? [...categories] : undefined,
  };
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
  const { t } = useI18n();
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
    return <ErrorState message={t('carte.list_error')} onRetry={() => void refetch()} />;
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
          <ThemedText themeColor="textSecondary">{t('carte.list_empty')}</ThemedText>
        </ThemedView>
      }
      ListFooterComponent={isFetchingNextPage ? <ActivityIndicator style={styles.footerSpinner} /> : null}
    />
  );
}

function PlaceMapView({ search }: { search: string }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const [subtypes, setSubtypes] = useState<Set<MapSubType>>(new Set());
  const [halalOverride, setHalalOverride] = useState<number | null>(null);
  const [noAlcohol, setNoAlcohol] = useState(false);
  const [radius, setRadius] = useState(2000);
  const [selected, setSelected] = useState<NearbyPlace | null>(null);

  // Défaut = préférence du profil (chargée async), tant que l'utilisateur
  // n'a pas bougé le curseur lui-même.
  const profileHalal = user?.halalStrictnessPreference ?? null;
  const minHalal = halalOverride ?? profileHalal ?? 1;

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setCoords(PARIS);
        setUsingFallback(true);
        return;
      }
      try {
        const pos = await Location.getCurrentPositionAsync({});
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      } catch {
        setCoords(PARIS);
        setUsingFallback(true);
      }
    })();
  }, []);

  const { types, categories } = useMemo(() => subtypesToQuery(subtypes), [subtypes]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['places-nearby', coords, types, categories, minHalal, noAlcohol, radius, search],
    queryFn: () =>
      placesApi.nearby({
        lat: coords!.latitude,
        lng: coords!.longitude,
        radius,
        types,
        categories,
        minHalal: minHalal > 1 ? minHalal : undefined,
        noAlcohol: noAlcohol || undefined,
        search: search || undefined,
      }),
    enabled: !!coords,
  });

  function toggleSubtype(value: MapSubType) {
    setSubtypes((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  return (
    <ThemedView style={styles.mapWrap}>
      <ThemedView style={styles.mapFilters}>
        <MapFilters
          subtypes={subtypes}
          onToggleSubtype={toggleSubtype}
          minHalal={minHalal}
          onMinHalal={setHalalOverride}
          isHalalFromProfile={halalOverride === null && profileHalal !== null}
          noAlcohol={noAlcohol}
          onToggleAlcohol={setNoAlcohol}
          radius={radius}
          onRadius={setRadius}
        />
        {usingFallback ? (
          <ThemedText type="small" themeColor="textSecondary">
            {t('carte.fallback')}
          </ThemedText>
        ) : null}
      </ThemedView>

      <ThemedView style={styles.mapArea}>
        {!coords || isLoading ? (
          <ThemedView style={styles.centered}>
            <ActivityIndicator />
          </ThemedView>
        ) : isError ? (
          <ErrorState
            message={t('carte.nearby_error')}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <PlaceMap
              places={data ?? []}
              userLocation={coords}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
            />
            {selected ? (
              <PlaceDetailSheet place={selected} onClose={() => setSelected(null)} />
            ) : null}
          </>
        )}
      </ThemedView>
    </ThemedView>
  );
}

export default function CarteScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('map');
  const [types, setTypes] = useState<PlaceType[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  function toggleType(type: PlaceType) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={[styles.header, { paddingTop: insets.top + WebTopBarInset + Spacing.three }]}>
        <ThemedText type="subtitle">{t('carte.title')}</ThemedText>
        <Input
          placeholder={t('carte.search_placeholder')}
          value={searchInput}
          onChangeText={setSearchInput}
          autoCapitalize="none"
          returnKeyType="search"
        />
        <ThemedView style={styles.segmentRow}>
          <SegmentButton
            label={t('carte.view_map')}
            active={viewMode === 'map'}
            onPress={() => setViewMode('map')}
          />
          <SegmentButton
            label={t('carte.view_list')}
            active={viewMode === 'list'}
            onPress={() => setViewMode('list')}
          />
        </ThemedView>
        {viewMode === 'list' ? (
          <TypeFilterChips selected={types} onToggle={toggleType} />
        ) : null}
      </ThemedView>

      {viewMode === 'list' ? (
        <PlaceListView types={types} search={search} />
      ) : (
        <PlaceMapView search={search} />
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
  mapWrap: {
    flex: 1,
  },
  mapFilters: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  mapArea: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  footerSpinner: {
    marginVertical: Spacing.three,
  },
});
