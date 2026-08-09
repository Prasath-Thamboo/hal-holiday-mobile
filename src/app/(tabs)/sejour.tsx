import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/error-state';
import { PlaceCard } from '@/components/place-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing, WebTopBarInset, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { placesApi } from '@/lib/api';
import type { PlaceType } from '@/lib/types';

const SECTIONS: { type: PlaceType; title: string; emoji: string; color: ThemeColor }[] = [
  { type: 'restaurant', title: 'Où manger', emoji: '🍽️', color: 'terracotta' },
  { type: 'mosque', title: 'Où prier', emoji: '🕌', color: 'primary' },
  { type: 'activity', title: 'Quoi visiter', emoji: '✨', color: 'gold' },
];

const HALAL_LEVELS = [
  { level: 1, label: 'Déclaratif', description: 'Le lieu se déclare halal sans certification tierce.' },
  { level: 2, label: 'Validé mosquée', description: 'Recommandé par une mosquée locale.' },
  { level: 3, label: 'Certifié', description: "Certifié par un organisme de certification halal agréé." },
  { level: 4, label: '100% Halal', description: "L'établissement est entièrement halal, sans exception." },
];

const SECTION_LIMIT = 6;

function Section({ type, title, emoji, color }: { type: PlaceType; title: string; emoji: string; color: ThemeColor }) {
  const theme = useTheme();
  const router = useRouter();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['sejour-section', type],
    queryFn: () => placesApi.list({ types: [type], limit: SECTION_LIMIT }),
  });

  return (
    <ThemedView style={styles.section}>
      <ThemedView style={styles.sectionHeader}>
        <ThemedView style={[styles.sectionIcon, { backgroundColor: `${theme[color]}26` }]}>
          <ThemedText style={styles.sectionEmoji}>{emoji}</ThemedText>
        </ThemedView>
        <ThemedText type="smallBold" style={styles.sectionTitle}>
          {title}
        </ThemedText>
      </ThemedView>

      {isLoading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : isError ? (
        <ErrorState message="Impossible de charger ces lieux." onRetry={() => void refetch()} />
      ) : data && data.data.length > 0 ? (
        <ThemedView style={styles.cardList}>
          {data.data.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </ThemedView>
      ) : (
        <ThemedText themeColor="textSecondary">Aucun lieu publié pour le moment.</ThemedText>
      )}

      {data && data.meta.total > SECTION_LIMIT && (
        <Button variant="ghost" onPress={() => router.push('/browse')}>
          {`Voir tout (${data.meta.total})`}
        </Button>
      )}
    </ThemedView>
  );
}

export default function SejourScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + WebTopBarInset + Spacing.five }]}>
      <ThemedView style={styles.hero}>
        <ThemedText type="title" style={styles.title}>
          Prévoir mon séjour
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Un guide rapide pour organiser votre séjour halal à Paris : où manger, où prier, et quoi visiter.
        </ThemedText>
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.legendCard}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.legendTitle}>
          COMPRENDRE LES NIVEAUX HALAL
        </ThemedText>
        {HALAL_LEVELS.map(({ level, label, description }) => (
          <ThemedView key={level} style={styles.legendRow}>
            <ThemedView type="primary" style={styles.legendBadge}>
              <ThemedText type="small" themeColor="onPrimary" style={styles.legendBadgeText}>
                {level}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.legendText}>
              <ThemedText type="small">{label}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {description}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        ))}
      </ThemedView>

      {SECTIONS.map((section) => (
        <Section key={section.type} {...section} />
      ))}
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
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
  },
  subtitle: {
    lineHeight: 22,
  },
  legendCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  legendTitle: {
    letterSpacing: 0.5,
  },
  legendRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  legendBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendBadgeText: {
    fontWeight: '700',
  },
  legendText: {
    flex: 1,
    gap: 1,
    backgroundColor: 'transparent',
  },
  section: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionEmoji: {
    fontSize: 16,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
  },
  cardList: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  spinner: {
    marginTop: Spacing.three,
  },
});
