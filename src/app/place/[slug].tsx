import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { placesApi } from '@/lib/api';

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

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ThemedView style={styles.badgeRow}>
        <Badge label={TYPE_LABELS[place.type] ?? place.type} />
        {place.halal_level && <Badge label={HALAL_LABELS[place.halal_level]} />}
        {place.prayer_room && <Badge label="Salle de prière" />}
        {place.serves_alcohol && <Badge label="Sert de l'alcool" tone="destructive" />}
      </ThemedView>

      <ThemedText type="title" style={styles.title}>
        {place.name}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{place.address}</ThemedText>

      {place.description && (
        <ThemedView style={styles.section}>
          <ThemedText type="smallBold">À propos</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            {place.description}
          </ThemedText>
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
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    backgroundColor: 'transparent',
    marginBottom: Spacing.one,
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: Spacing.four,
  },
  title: {
    fontSize: 28,
    lineHeight: 32,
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
