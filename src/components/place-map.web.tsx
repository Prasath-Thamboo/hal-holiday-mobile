import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { NearbyPlace } from '@/lib/types';

interface Props {
  places: NearbyPlace[];
  userLocation: { latitude: number; longitude: number };
}

// react-native-maps has no web support. This app targets iOS/Android first —
// the web build gets a simple list fallback instead of a real map.
export function PlaceMap({ places }: Props) {
  return (
    <ThemedView style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.hint}>
        La vue carte est disponible dans l’app iOS/Android. Voici les lieux à proximité :
      </ThemedText>
      {places.map((place) => (
        <ThemedText key={place.id}>{place.name}</ThemedText>
      ))}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  hint: {
    marginBottom: Spacing.two,
  },
});
