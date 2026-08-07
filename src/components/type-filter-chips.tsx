import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PlaceType } from '@/lib/types';

const TYPE_OPTIONS: { value: PlaceType; label: string }[] = [
  { value: 'restaurant', label: 'Restaurants' },
  { value: 'mosque', label: 'Mosquées' },
  { value: 'activity', label: 'Activités' },
];

interface Props {
  selected: PlaceType[];
  onToggle: (type: PlaceType) => void;
}

export function TypeFilterChips({ selected, onToggle }: Props) {
  const theme = useTheme();

  return (
    <ThemedView style={styles.row}>
      {TYPE_OPTIONS.map(({ value, label }) => {
        const active = selected.includes(value);
        return (
          <Pressable key={value} onPress={() => onToggle(value)}>
            <ThemedView
              type={active ? 'primary' : 'backgroundElement'}
              style={[styles.chip, { borderColor: theme.border }]}>
              <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                {label}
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
