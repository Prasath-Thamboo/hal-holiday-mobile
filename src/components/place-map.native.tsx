import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import type { NearbyPlace } from '@/lib/types';

interface Props {
  places: NearbyPlace[];
  userLocation: { latitude: number; longitude: number };
}

export function PlaceMap({ places, userLocation }: Props) {
  const router = useRouter();

  return (
    <MapView
      style={styles.map}
      showsUserLocation
      initialRegion={{
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}>
      {places.map((place) => (
        <Marker
          key={place.id}
          coordinate={{ latitude: place.latitude, longitude: place.longitude }}
          title={place.name}
          description={place.address}
          onCalloutPress={() =>
            router.push({ pathname: '/place/[slug]', params: { slug: place.slug } })
          }
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
