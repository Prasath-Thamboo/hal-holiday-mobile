import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { halalTag } from '@/lib/halal';
import { todaySummary } from '@/lib/opening-hours';
import type { NearbyPlace } from '@/lib/types';

interface Props {
  places: NearbyPlace[];
  userLocation: { latitude: number; longitude: number };
  selectedId?: string | null;
  onSelect?: (place: NearbyPlace) => void;
}

// react-native-maps n'a pas de support web. Le build web tombe sur une liste.
export function PlaceMap({ places, selectedId, onSelect }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.hint}>
        La carte interactive est disponible dans l’app iOS/Android. Voici les lieux du périmètre :
      </ThemedText>
      {places.map((place) => {
        const tag = halalTag(place.halal_level);
        return (
          <Pressable key={place.id} onPress={() => onSelect?.(place)}>
            <ThemedView
              type={place.id === selectedId ? 'primary' : 'backgroundElement'}
              style={styles.row}>
              <ThemedText type="smallBold">{place.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {place.address}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {[tag, place.opening_hours ? todaySummary(place.opening_hours) : null]
                  .filter(Boolean)
                  .join(' · ')}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.four,
    gap: Spacing.two,
  },
  hint: {
    marginBottom: Spacing.two,
  },
  row: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: 2,
  },
});
