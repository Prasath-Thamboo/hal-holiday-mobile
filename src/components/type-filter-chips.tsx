import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlaceType } from '@/lib/types';

const TYPE_OPTIONS: { value: PlaceType; label: string; emoji: string; color: ThemeColor }[] = [
  { value: 'restaurant', label: 'Restaurants', emoji: '🍽️', color: 'terracotta' },
  { value: 'mosque', label: 'Mosquées', emoji: '🕌', color: 'primary' },
  { value: 'activity', label: 'Activités', emoji: '✨', color: 'gold' },
];

interface Props {
  selected: PlaceType[];
  onToggle: (type: PlaceType) => void;
}

export function TypeFilterChips({ selected, onToggle }: Props) {
  const theme = useTheme();

  return (
    <ThemedView style={styles.row}>
      {TYPE_OPTIONS.map(({ value, label, emoji, color }) => {
        const active = selected.includes(value);
        const tint = theme[color];
        return (
          <Pressable key={value} onPress={() => onToggle(value)}>
            <ThemedView
              style={[
                styles.chip,
                { borderColor: active ? tint : theme.border, backgroundColor: active ? tint : theme.backgroundElement },
              ]}>
              <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                {emoji} {label}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    borderWidth: 1,
  },
});
