import { Link } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { FavoriteButton } from '@/components/favorite-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isOpenAt } from '@/lib/opening-hours';
import type { NearbyPlace, Place } from '@/lib/types';

const TYPE_LABELS: Record<string, string> = {
  restaurant: 'Restaurant',
  mosque: 'Mosquée',
  activity: 'Activité',
};

const TYPE_STYLE: Record<string, { emoji: string; color: ThemeColor }> = {
  restaurant: { emoji: '🍽️', color: 'terracotta' },
  mosque: { emoji: '🕌', color: 'primary' },
  activity: { emoji: '✨', color: 'gold' },
};

const HALAL_LABELS: Record<number, string> = {
  1: 'Déclaratif',
  2: 'Validé mosquée',
  3: 'Certifié',
  4: '100% Halal',
};

function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

function Pill({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <ThemedView type="backgroundElement" style={styles.pill}>
      <ThemedText type="small" themeColor="textSecondary" style={{ color: theme.textSecondary }}>
        {label}
      </ThemedText>
    </ThemedView>
  );
}

export function PlaceCard({ place }: { place: Place | NearbyPlace }) {
  const theme = useTheme();
  const distanceM = 'distance_m' in place ? parseFloat(place.distance_m) : null;
  const halalLabel = place.halal_level ? HALAL_LABELS[place.halal_level] : null;
  const typeStyle = TYPE_STYLE[place.type];

  return (
    <Link href={{ pathname: '/place/[slug]', params: { slug: place.slug } }} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <ThemedView type="backgroundElement" style={styles.card}>
          {typeStyle && <ThemedView style={[styles.accentBar, { backgroundColor: theme[typeStyle.color] }]} />}
          <ThemedView style={styles.favoriteOverlay}>
            <FavoriteButton placeId={place.id} />
          </ThemedView>
          <ThemedView style={styles.body}>
            <ThemedView style={styles.header}>
              {typeStyle && (
                <ThemedView style={[styles.avatar, { backgroundColor: `${theme[typeStyle.color]}26` }]}>
                  <ThemedText style={styles.avatarEmoji}>{typeStyle.emoji}</ThemedText>
                </ThemedView>
              )}
              <ThemedView style={styles.headerText}>
                <ThemedView style={styles.nameRow}>
                  <ThemedText type="smallBold" style={[styles.name, styles.nameWithOverlay]} numberOfLines={1}>
                    {place.name}
                  </ThemedText>
                  {distanceM !== null && (
                    <ThemedText type="small" themeColor="textSecondary">
                      {formatDistance(distanceM)}
                    </ThemedText>
                  )}
                </ThemedView>
                <ThemedView style={styles.pillRow}>
                  <Pill label={TYPE_LABELS[place.type] ?? place.type} />
                  {halalLabel && <Pill label={halalLabel} />}
                  {place.prayer_room && <Pill label="Salle de prière" />}
                  {place.opening_hours && (
                    <Pill label={isOpenAt(place.opening_hours) ? 'Ouvert' : 'Fermé'} />
                  )}
                </ThemedView>
              </ThemedView>
            </ThemedView>

            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={{ color: theme.textSecondary }}>
              {place.address}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
  card: {
    flexDirection: 'row',
    borderRadius: Spacing.three,
    overflow: 'hidden',
  },
  favoriteOverlay: {
    position: 'absolute',
    top: Spacing.one,
    right: Spacing.one,
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 16,
    lineHeight: 20,
  },
  headerText: {
    flex: 1,
    gap: 2,
    backgroundColor: 'transparent',
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  name: {
    flex: 1,
  },
  nameWithOverlay: {
    paddingRight: Spacing.five,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  pill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.four,
  },
});
