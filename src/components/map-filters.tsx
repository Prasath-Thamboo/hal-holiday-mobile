import { Pressable, StyleSheet, Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { HALAL_SLIDER_MARKS } from '@/lib/halal';
import { useI18n } from '@/lib/i18n';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type MapSubType = 'mosque' | 'restaurant' | 'touristique' | 'divertissement';

const SUBTYPE_OPTIONS: { value: MapSubType; labelKey: string }[] = [
  { value: 'mosque', labelKey: 'carte.filter_mosque' },
  { value: 'restaurant', labelKey: 'carte.filter_restaurant' },
  { value: 'touristique', labelKey: 'carte.filter_tourism' },
  { value: 'divertissement', labelKey: 'carte.filter_entertainment' },
];

export const RADIUS_OPTIONS = [
  { value: 1000, label: '1 km' },
  { value: 2000, label: '2 km' },
  { value: 5000, label: '5 km' },
  { value: 10000, label: '10 km' },
] as const;

interface Props {
  subtypes: Set<MapSubType>;
  onToggleSubtype: (value: MapSubType) => void;
  minHalal: number;
  onMinHalal: (value: number) => void;
  isHalalFromProfile: boolean;
  noAlcohol: boolean;
  onToggleAlcohol: (value: boolean) => void;
  radius: number;
  onRadius: (value: number) => void;
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress}>
      <ThemedView
        style={[
          styles.chip,
          {
            borderColor: active ? theme.primary : theme.border,
            backgroundColor: active ? theme.primary : theme.backgroundElement,
          },
        ]}>
        <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function MapFilters({
  subtypes,
  onToggleSubtype,
  minHalal,
  onMinHalal,
  isHalalFromProfile,
  noAlcohol,
  onToggleAlcohol,
  radius,
  onRadius,
}: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const halalLabel = HALAL_SLIDER_MARKS.find((m) => m.value === minHalal)?.label;

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.row}>
        {SUBTYPE_OPTIONS.map(({ value, labelKey }) => (
          <Chip
            key={value}
            label={t(labelKey)}
            active={subtypes.has(value)}
            onPress={() => onToggleSubtype(value)}
          />
        ))}
      </ThemedView>

      <ThemedView style={styles.halalBlock}>
        <ThemedText type="small" themeColor="textSecondary">
          {t('carte.halal_min')} : {halalLabel}
          {isHalalFromProfile ? ` · ${t('carte.halal_from_profile')}` : ''}
        </ThemedText>
        <ThemedView style={styles.row}>
          {HALAL_SLIDER_MARKS.map((mark) => (
            <Chip
              key={mark.value}
              label={String(mark.value)}
              active={minHalal === mark.value}
              onPress={() => onMinHalal(mark.value)}
            />
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.halalBlock}>
        <ThemedText type="small" themeColor="textSecondary">
          {t('carte.radius')}
        </ThemedText>
        <ThemedView style={styles.row}>
          {RADIUS_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              active={radius === opt.value}
              onPress={() => onRadius(opt.value)}
            />
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.switchRow}>
        <ThemedText type="small">{t('carte.hide_alcohol')}</ThemedText>
        <Switch
          value={noAlcohol}
          onValueChange={onToggleAlcohol}
          trackColor={{ true: theme.primary }}
          thumbColor={theme.onPrimary}
        />
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  halalBlock: {
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
});
