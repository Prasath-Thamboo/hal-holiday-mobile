import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet } from 'react-native';

import { DraggableList } from '@/components/draggable-list';
import { ErrorState } from '@/components/error-state';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { favoritesApi, placesApi, tripsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import {
  findTimeConflicts,
  formatDateRange,
  formatDayLabel,
  SLOT_I18N_KEY,
} from '@/lib/trip';
import {
  ApiError,
  TRIP_SLOTS,
  type Place,
  type TripItem,
  type TripSlot,
} from '@/lib/types';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const { t, locale } = useI18n();
  const { accessToken } = useAuth();
  const qc = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['trip', id],
    queryFn: () => tripsApi.get(id, accessToken!),
    enabled: !!accessToken && !!id,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['trip', id] });

  const updateTrip = useMutation({
    mutationFn: () =>
      tripsApi.update(id, { title: title.trim(), startDate, endDate }, accessToken!),
    onSuccess: () => {
      void invalidate();
      void qc.invalidateQueries({ queryKey: ['trips'] });
      setEditing(false);
    },
    onError: (err) => alertErr(err),
  });

  const removeTrip = useMutation({
    mutationFn: () => tripsApi.remove(id, accessToken!),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['trips'] });
      router.back();
    },
    onError: (err) => alertErr(err),
  });

  function alertErr(err: unknown) {
    Alert.alert(
      t('common.error'),
      err instanceof ApiError ? err.message : t('common.generic_error'),
    );
  }

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }
  if (isError || !data) {
    return <ErrorState message={t('planning.trip_not_found')} onRetry={() => void refetch()} />;
  }

  const { trip, days } = data;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {editing ? (
        <ThemedView type="backgroundElement" style={styles.editCard}>
          <Input value={title} onChangeText={setTitle} placeholder={trip.title} />
          <Input
            value={startDate}
            onChangeText={setStartDate}
            placeholder={trip.startDate}
            autoCapitalize="none"
          />
          <Input
            value={endDate}
            onChangeText={setEndDate}
            placeholder={trip.endDate}
            autoCapitalize="none"
          />
          <ThemedView style={styles.row}>
            <Button onPress={() => updateTrip.mutate()} loading={updateTrip.isPending}>
              {t('planning.save')}
            </Button>
            <Button variant="ghost" onPress={() => setEditing(false)}>
              {t('planning.cancel')}
            </Button>
          </ThemedView>
        </ThemedView>
      ) : (
        <ThemedView style={styles.headerBlock}>
          <ThemedText type="title" style={styles.title}>
            {trip.title}
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            {formatDateRange(trip.startDate, trip.endDate, locale)}
          </ThemedText>
          <ThemedView style={styles.row}>
            <Button
              variant="outline"
              onPress={() => {
                setTitle(trip.title);
                setStartDate(trip.startDate);
                setEndDate(trip.endDate);
                setEditing(true);
              }}>
              {t('planning.edit')}
            </Button>
            <Button
              variant={confirmDelete ? 'destructive' : 'ghost'}
              loading={removeTrip.isPending}
              onPress={() =>
                confirmDelete ? removeTrip.mutate() : setConfirmDelete(true)
              }>
              {confirmDelete ? t('planning.delete_confirm') : t('planning.delete_trip')}
            </Button>
          </ThemedView>
        </ThemedView>
      )}

      {days.map((day) => {
        const conflicts = findTimeConflicts(day.items);
        return (
          <ThemedView key={day.date} style={styles.daySection}>
            <ThemedText type="smallBold" style={styles.dayHeading}>
              {formatDayLabel(day.date, locale)}
            </ThemedText>
            {day.items.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('planning.empty_day')}
              </ThemedText>
            ) : null}
            {conflicts.size > 0 ? (
              <ThemedText type="small" style={{ color: theme.destructive }}>
                ⚠ {t('planning.time_conflict_day')}
              </ThemedText>
            ) : null}
            {TRIP_SLOTS.map((slot) => (
              <SlotBlock
                key={slot}
                tripId={id}
                token={accessToken!}
                date={day.date}
                slot={slot}
                items={day.items.filter((it) => it.slot === slot)}
                conflicts={conflicts}
                onChanged={invalidate}
                theme={theme}
                t={t}
              />
            ))}
          </ThemedView>
        );
      })}
    </ScrollView>
  );
}

function SlotBlock({
  tripId,
  token,
  date,
  slot,
  items,
  conflicts,
  onChanged,
  theme,
  t,
}: {
  tripId: string;
  token: string;
  date: string;
  slot: TripSlot;
  items: TripItem[];
  conflicts: Set<string>;
  onChanged: () => void;
  theme: ReturnType<typeof useTheme>;
  t: Translate;
}) {
  const [picking, setPicking] = useState(false);

  async function reorderItem(from: number, to: number) {
    const item = items[from];
    if (!item) return;
    try {
      await tripsApi.updateItem(tripId, item.id, { position: to }, token);
      onChanged();
    } catch {
      /* ignore */
    }
  }

  return (
    <ThemedView type="backgroundElement" style={styles.slotCard}>
      <ThemedView style={styles.slotHeader}>
        <ThemedText type="small" themeColor="textSecondary">
          {t(SLOT_I18N_KEY[slot]).toUpperCase()}
        </ThemedText>
        <Pressable onPress={() => setPicking((v) => !v)} hitSlop={8}>
          <ThemedText type="small" themeColor="primary">
            {picking ? '×' : `+ ${t('planning.add_place')}`}
          </ThemedText>
        </Pressable>
      </ThemedView>

      <DraggableList
        data={items}
        keyExtractor={(item) => item.id}
        onReorder={reorderItem}
        renderItem={(item, i) => (
          <ItemRow
            tripId={tripId}
            token={token}
            item={item}
            index={i}
            isFirst={i === 0}
            isLast={i === items.length - 1}
            hasConflict={conflicts.has(item.id)}
            onChanged={onChanged}
            theme={theme}
            t={t}
          />
        )}
      />

      {picking ? (
        <PlacePicker
          token={token}
          t={t}
          onPick={async (placeId) => {
            try {
              await tripsApi.addItem(tripId, { placeId, date, slot }, token);
              setPicking(false);
              onChanged();
            } catch {
              /* ignore */
            }
          }}
        />
      ) : null}
    </ThemedView>
  );
}

function ItemRow({
  tripId,
  token,
  item,
  index,
  isFirst,
  isLast,
  hasConflict,
  onChanged,
  theme,
  t,
}: {
  tripId: string;
  token: string;
  item: TripItem;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  hasConflict: boolean;
  onChanged: () => void;
  theme: ReturnType<typeof useTheme>;
  t: Translate;
}) {
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
      onChanged();
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  }

  return (
    <ThemedView style={styles.itemRow}>
      <ThemedView style={styles.arrows}>
        <Pressable
          disabled={isFirst || busy}
          hitSlop={6}
          onPress={() =>
            run(() =>
              tripsApi.updateItem(tripId, item.id, { position: index - 1 }, token),
            )
          }>
          <ThemedText style={{ color: isFirst ? theme.border : theme.textSecondary }}>
            ▲
          </ThemedText>
        </Pressable>
        <Pressable
          disabled={isLast || busy}
          hitSlop={6}
          onPress={() =>
            run(() =>
              tripsApi.updateItem(tripId, item.id, { position: index + 1 }, token),
            )
          }>
          <ThemedText style={{ color: isLast ? theme.border : theme.textSecondary }}>
            ▼
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.itemBody}>
        <ThemedText type="small" style={styles.itemName}>
          {item.place.name}
          {item.time ? `  ·  ${item.time}` : ''}
        </ThemedText>
        {hasConflict ? (
          <ThemedText type="small" style={{ color: theme.destructive }}>
            ⚠ {t('planning.time_conflict')}
          </ThemedText>
        ) : null}
        {item.note ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {item.note}
          </ThemedText>
        ) : null}
      </ThemedView>

      <Pressable
        disabled={busy}
        hitSlop={6}
        onPress={() => run(() => tripsApi.removeItem(tripId, item.id, token))}>
        <ThemedText type="small" style={{ color: theme.destructive }}>
          {t('planning.remove')}
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

function PlacePicker({
  token,
  onPick,
  t,
}: {
  token: string;
  onPick: (placeId: string) => void;
  t: Translate;
}) {
  const [q, setQ] = useState('');

  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.list(token),
  });
  const { data: search } = useQuery({
    queryKey: ['place-search', q],
    queryFn: () => placesApi.list({ search: q, limit: 8 }),
    enabled: q.trim().length >= 2,
  });

  const list: Place[] = q.trim().length >= 2 ? (search?.data ?? []) : (favorites ?? []);

  return (
    <ThemedView style={styles.picker}>
      <Input
        value={q}
        onChangeText={setQ}
        placeholder={t('planning.search_places')}
        autoCapitalize="none"
      />
      {q.trim().length < 2 ? (
        <ThemedText type="small" themeColor="textSecondary">
          {t('planning.pick_from_favorites')}
        </ThemedText>
      ) : null}
      {list.map((place) => (
        <Pressable key={place.id} onPress={() => onPick(place.id)}>
          <ThemedView style={styles.pickerRow}>
            <ThemedText type="small" style={styles.itemName}>
              {place.name}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
              {place.address}
            </ThemedText>
          </ThemedView>
        </Pressable>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.four, gap: Spacing.four },
  headerBlock: { gap: Spacing.two, backgroundColor: 'transparent' },
  title: { fontSize: 26, lineHeight: 32 },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    flexWrap: 'wrap',
    backgroundColor: 'transparent',
  },
  editCard: { borderRadius: Spacing.three, padding: Spacing.four, gap: Spacing.two },
  daySection: { gap: Spacing.two, backgroundColor: 'transparent' },
  dayHeading: { textTransform: 'capitalize', fontSize: 16 },
  slotCard: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.two },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  arrows: { alignItems: 'center', backgroundColor: 'transparent' },
  itemBody: { flex: 1, backgroundColor: 'transparent' },
  itemName: { fontWeight: '600' },
  picker: { gap: Spacing.one, backgroundColor: 'transparent' },
  pickerRow: { paddingVertical: Spacing.one, backgroundColor: 'transparent' },
});
