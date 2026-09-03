import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import type { NearbyPlace, Place, PlaceCategory, PlaceType } from '@/lib/types';

type MarkerKind = PlaceType | PlaceCategory;

const MARKER_STYLE: Record<MarkerKind, { emoji: string; bg: string }> = {
  mosque: { emoji: '🕌', bg: '#1f7a5a' },
  restaurant: { emoji: '🍽️', bg: '#c4623d' },
  activity: { emoji: '✨', bg: '#c99a2e' },
  touristique: { emoji: '🏛️', bg: '#2e6fc9' },
  divertissement: { emoji: '🎭', bg: '#8b5cf6' },
};

function markerKind(place: Pick<Place, 'type' | 'category'>): MarkerKind {
  if (place.type === 'activity' && place.category) return place.category;
  return place.type;
}

interface Props {
  places: NearbyPlace[];
  userLocation: { latitude: number; longitude: number };
  selectedId?: string | null;
  onSelect?: (place: NearbyPlace) => void;
}

export function PlaceMap({ places, userLocation, selectedId, onSelect }: Props) {
  const initialRegion = useMemo(
    () => ({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }),
    [userLocation.latitude, userLocation.longitude],
  );

  return (
    <MapView style={styles.map} showsUserLocation initialRegion={initialRegion}>
      {places.map((place) => {
        const { emoji, bg } = MARKER_STYLE[markerKind(place)];
        const active = place.id === selectedId;
        return (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            onPress={() => onSelect?.(place)}
            tracksViewChanges={false}
          >
            <View
              style={[
                styles.pin,
                { backgroundColor: bg },
                active && styles.pinActive,
              ]}
            >
              <Text style={styles.pinEmoji}>{emoji}</Text>
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  pin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  pinActive: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderColor: '#1f7a5a',
  },
  pinEmoji: {
    fontSize: 16,
  },
});
