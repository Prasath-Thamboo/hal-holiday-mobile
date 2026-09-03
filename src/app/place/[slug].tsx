import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { FavoriteButton } from '@/components/favorite-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { placesApi } from '@/lib/api';
import { formatSlots, todaySummary, weekRows } from '@/lib/opening-hours';

const TYPE_STYLE: Record<string, { emoji: string; color: ThemeColor }> = {
  restaurant: { emoji: '🍽️', color: 'terracotta' },
  mosque: { emoji: '🕌', color: 'primary' },
  activity: { emoji: '✨', color: 'gold' },
};

const CATEGORY_LABELS: Record<string, string> = {
  touristique: 'Lieu touristique',
  divertissement: 'Lieu de divertissement',
};

function openDirections(name: string, latitude: number, longitude: number) {
  const label = encodeURIComponent(name);
  const url = Platform.select({
    ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
    android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
    default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
  });
  void Linking.openURL(url);
}

const TYPE_LABELS: Record<string, string> = {
  restaurant: 'Restaurant',
  mosque: 'Mosquée',
  activity: 'Activité',
};

const HALAL_LABELS: Record<number, string> = {
  1: 'Niveau 1 — Auto-déclaré',
  2: 'Niveau 2 — Validé par la mosquée locale',
  3: 'Niveau 3 — Certifié par un organisme agréé',
  4: 'Niveau 4 — 100% Halal',
};

function Badge({ label, tone = 'default' }: { label: string; tone?: 'default' | 'destructive' }) {
  const theme = useTheme();
  return (
    <ThemedView
      type="backgroundElement"
      style={[styles.badge, tone === 'destructive' && { backgroundColor: theme.destructive }]}>
      <ThemedText type="small" style={tone === 'destructive' && { color: theme.onPrimary }}>
        {label}
      </ThemedText>
    </ThemedView>
  );
}

export default function PlaceDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const theme = useTheme();

  const { data: place, isLoading } = useQuery({
    queryKey: ['place', slug],
    queryFn: () => placesApi.bySlug(slug),
  });

  if (isLoading || !place) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  const typeStyle = TYPE_STYLE[place.type];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedView style={styles.headerRow}>
        {typeStyle && (
          <ThemedView style={[styles.avatar, { backgroundColor: `${theme[typeStyle.color]}26` }]}>
            <ThemedText style={styles.avatarEmoji}>{typeStyle.emoji}</ThemedText>
          </ThemedView>
        )}
        <ThemedView style={styles.headerText}>
          <ThemedView style={styles.badgeRow}>
            <Badge
              label={
                (place.category && CATEGORY_LABELS[place.category]) ??
                TYPE_LABELS[place.type] ??
                place.type
              }
            />
            {place.halal_level && <Badge label={HALAL_LABELS[place.halal_level]} />}
            {place.prayer_room && <Badge label="Salle de prière" />}
            {place.serves_alcohol && <Badge label="Sert de l'alcool" tone="destructive" />}
          </ThemedView>

          <ThemedView style={styles.titleRow}>
            <ThemedText type="title" style={[styles.title, styles.titleFlex]}>
              {place.name}
            </ThemedText>
            <FavoriteButton placeId={place.id} />
          </ThemedView>
          <ThemedText themeColor="textSecondary">{place.address}</ThemedText>
        </ThemedView>
      </ThemedView>

      {place.latitude !== undefined && place.longitude !== undefined && (
        <ThemedView style={styles.directionsButton}>
          <Button
            variant="outline"
            onPress={() => openDirections(place.name, place.latitude!, place.longitude!)}>
            Itinéraire
          </Button>
        </ThemedView>
      )}

      {place.description && (
        <ThemedView style={styles.section}>
          <ThemedText type="smallBold">À propos</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            {place.description}
          </ThemedText>
        </ThemedView>
      )}

      {place.opening_hours && (
        <ThemedView style={styles.section}>
          <ThemedText type="smallBold">Horaires</ThemedText>
          <ThemedText themeColor="textSecondary">
            {todaySummary(place.opening_hours)}
          </ThemedText>
          {weekRows(place.opening_hours).map((row) => (
            <ThemedText
              key={row.day}
              type="small"
              themeColor={row.isToday ? 'text' : 'textSecondary'}>
              {row.label.padEnd(9, ' ')} {formatSlots(row.slots)}
            </ThemedText>
          ))}
        </ThemedView>
      )}

      <ThemedView style={styles.detailsGrid}>
        <ThemedView style={styles.detailItem}>
          <ThemedText type="smallBold">Arrondissement</ThemedText>
          <ThemedText themeColor="textSecondary">{place.arrondissement}e</ThemedText>
        </ThemedView>
        <ThemedView style={styles.detailItem}>
          <ThemedText type="smallBold">Ville</ThemedText>
          <ThemedText themeColor="textSecondary">{place.city}</ThemedText>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.one,
  },
  headerRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    backgroundColor: 'transparent',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 20,
    lineHeight: 24,
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
    backgroundColor: 'transparent',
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  titleFlex: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
  },
  directionsButton: {
    alignItems: 'flex-start',
    marginTop: Spacing.two,
    backgroundColor: 'transparent',
  },
  section: {
    marginTop: Spacing.four,
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  description: {
    lineHeight: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.four,
    marginTop: Spacing.four,
    backgroundColor: 'transparent',
  },
  detailItem: {
    gap: 2,
    minWidth: 120,
    backgroundColor: 'transparent',
  },
});
