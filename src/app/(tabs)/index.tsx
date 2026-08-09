import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { PlaceCard } from '@/components/place-card';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, WebTopBarInset } from '@/constants/theme';
import { placesApi } from '@/lib/api';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['places-featured'],
    queryFn: () => placesApi.list({ limit: 3 }),
  });

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + WebTopBarInset + Spacing.five }]}>
      <ThemedView style={styles.hero}>
        <ThemedText type="title" style={styles.title}>
          Hal-Holiday
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Trouvez des restaurants, mosquées et activités halal près de vous à Paris.
        </ThemedText>
        <Button onPress={() => router.push('/browse')}>Rechercher un lieu</Button>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="smallBold">À la une</ThemedText>
        {isLoading ? (
          <ActivityIndicator style={styles.spinner} />
        ) : isError ? (
          <ErrorState message="Impossible de charger les lieux à la une." onRetry={() => void refetch()} />
        ) : (
          <ThemedView style={styles.list}>
            {data?.data.map((place) => <PlaceCard key={place.id} place={place} />)}
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.five,
  },
  hero: {
    gap: Spacing.three,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 34,
    lineHeight: 44,
  },
  subtitle: {
    lineHeight: 22,
  },
  section: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  list: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  spinner: {
    marginTop: Spacing.three,
  },
});
