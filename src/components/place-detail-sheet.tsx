import { useRouter } from 'expo-router';
import { Linking, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';

import { FavoriteButton } from '@/components/favorite-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { halalFull, halalTag } from '@/lib/halal';
import { useI18n } from '@/lib/i18n';
import { formatSlots, todaySummary, weekRows } from '@/lib/opening-hours';
import type { NearbyPlace } from '@/lib/types';

function openDirections(name: string, latitude: number, longitude: number) {
  const label = encodeURIComponent(name);
  const url = Platform.select({
    ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
    android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
    default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
  });
  void Linking.openURL(url);
}

function Badge({ label }: { label: string }) {
  return (
    <ThemedView type="backgroundElement" style={styles.badge}>
      <ThemedText type="small">{label}</ThemedText>
    </ThemedView>
  );
}

interface Props {
  place: NearbyPlace;
  onClose: () => void;
}

export function PlaceDetailSheet({ place, onClose }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();
  const tag = halalTag(place.halal_level);

  return (
    <ThemedView style={[styles.sheet, { borderColor: theme.border }]}>
      <ThemedView style={styles.handleRow}>
        <ThemedText type="smallBold" style={styles.title} numberOfLines={1}>
          {place.name}
        </ThemedText>
        <Pressable onPress={onClose} hitSlop={8}>
          <ThemedText type="small" themeColor="textSecondary">
            {t('common.close')}
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <ThemedView style={styles.badgeRow}>
          {tag ? <Badge label={tag} /> : null}
          {place.category ? <Badge label={t(`place.category_${place.category}`)} /> : null}
          {place.prayer_room ? <Badge label={t('place.prayer_room')} /> : null}
          {place.serves_alcohol ? <Badge label={t('place.serves_alcohol')} /> : null}
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary">
          {place.address}
        </ThemedText>

        {place.opening_hours ? (
          <ThemedView style={styles.hours}>
            <ThemedText type="smallBold">{todaySummary(place.opening_hours)}</ThemedText>
            {weekRows(place.opening_hours).map((row) => (
              <ThemedText
                key={row.day}
                type="small"
                themeColor={row.isToday ? 'text' : 'textSecondary'}>
                {row.label.padEnd(9, ' ')} {formatSlots(row.slots)}
              </ThemedText>
            ))}
          </ThemedView>
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            {t('place.hours_unknown')}
          </ThemedText>
        )}

        {place.halal_level ? (
          <ThemedText type="small" themeColor="textSecondary">
            {halalFull(place.halal_level)}
          </ThemedText>
        ) : null}
      </ScrollView>

      <ThemedView style={styles.actions}>
        <ThemedView style={styles.actionButton}>
          <Button
            variant="outline"
            onPress={() =>
              router.push({ pathname: '/place/[slug]', params: { slug: place.slug } })
            }>
            {t('place.details')}
          </Button>
        </ThemedView>
        <ThemedView style={styles.actionButton}>
          <Button
            onPress={() => openDirections(place.name, place.latitude, place.longitude)}>
            {t('place.directions')}
          </Button>
        </ThemedView>
        <FavoriteButton placeId={place.id} />
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    bottom: Spacing.three,
    maxHeight: '55%',
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  title: {
    flex: 1,
  },
  body: {
    flexShrink: 1,
    backgroundColor: 'transparent',
  },
  bodyContent: {
    gap: Spacing.two,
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
  hours: {
    gap: 2,
    backgroundColor: 'transparent',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
