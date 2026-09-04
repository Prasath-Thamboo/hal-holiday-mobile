import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';

import { OpeningHoursEditor } from '@/components/admin/opening-hours-editor';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/lib/i18n';
import type { CreatePlaceInput, OpeningHours, Place, PlaceCategory, PlaceType } from '@/lib/types';

const HALAL_LEVEL_OPTIONS = [1, 2, 3, 4];

function ChoiceRow<T>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <ThemedView style={styles.choiceRow}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable key={String(option.value)} onPress={() => onChange(option.value)}>
            <ThemedView type={active ? 'primary' : 'backgroundElement'} style={styles.choiceChip}>
              <ThemedText type="small" style={{ color: active ? theme.onPrimary : theme.text }}>
                {option.label}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </ThemedView>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <ThemedView style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
    </ThemedView>
  );
}

function SwitchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <ThemedView style={styles.switchRow}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.primary }}
        thumbColor={theme.onPrimary}
      />
    </ThemedView>
  );
}

interface Props {
  initialValue?: Place;
  submitLabel: string;
  onSubmit: (dto: CreatePlaceInput) => Promise<void>;
}

export function PlaceForm({ initialValue, submitLabel, onSubmit }: Props) {
  const theme = useTheme();
  const { t } = useI18n();

  const TYPE_OPTIONS: { value: PlaceType; label: string }[] = [
    { value: 'restaurant', label: t('admin.f_type_restaurant') },
    { value: 'mosque', label: t('admin.f_type_mosque') },
    { value: 'activity', label: t('admin.f_type_activity') },
  ];
  const CATEGORY_OPTIONS: { value: PlaceCategory | null; label: string }[] = [
    { value: null, label: t('admin.f_cat_none') },
    { value: 'touristique', label: t('admin.f_cat_touristique') },
    { value: 'divertissement', label: t('admin.f_cat_divertissement') },
  ];

  const [type, setType] = useState<PlaceType>(initialValue?.type ?? 'restaurant');
  const [category, setCategory] = useState<PlaceCategory | null>(initialValue?.category ?? null);
  const [openingHours, setOpeningHours] = useState<OpeningHours | null>(
    initialValue?.opening_hours ?? null,
  );
  const [name, setName] = useState(initialValue?.name ?? '');
  const [slug, setSlug] = useState(initialValue?.slug ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [address, setAddress] = useState(initialValue?.address ?? '');
  const [arrondissement, setArrondissement] = useState(String(initialValue?.arrondissement ?? ''));
  const [city, setCity] = useState(initialValue?.city ?? 'Paris');
  const [latitude, setLatitude] = useState(
    initialValue?.latitude !== undefined ? String(initialValue.latitude) : '',
  );
  const [longitude, setLongitude] = useState(
    initialValue?.longitude !== undefined ? String(initialValue.longitude) : '',
  );
  const [halalLevel, setHalalLevel] = useState<number | null>(initialValue?.halal_level ?? null);
  const [servesAlcohol, setServesAlcohol] = useState(initialValue?.serves_alcohol ?? false);
  const [prayerRoom, setPrayerRoom] = useState(initialValue?.prayer_room ?? false);
  const [published, setPublished] = useState(initialValue?.published ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);

    const arrondissementNum = parseInt(arrondissement, 10);
    const latitudeNum = parseFloat(latitude);
    const longitudeNum = parseFloat(longitude);

    if (!name.trim() || !slug.trim() || !address.trim()) {
      setError(t('admin.f_err_required'));
      return;
    }
    if (Number.isNaN(arrondissementNum) || Number.isNaN(latitudeNum) || Number.isNaN(longitudeNum)) {
      setError(t('admin.f_err_numbers'));
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || undefined,
        address: address.trim(),
        arrondissement: arrondissementNum,
        city: city.trim() || undefined,
        latitude: latitudeNum,
        longitude: longitudeNum,
        category: type === 'activity' ? category : null,
        opening_hours: openingHours,
        halal_level: halalLevel ?? undefined,
        serves_alcohol: servesAlcohol,
        prayer_room: prayerRoom,
        published,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.generic_error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FormField label={t('admin.f_type')}>
        <ChoiceRow options={TYPE_OPTIONS} value={type} onChange={setType} />
      </FormField>

      {type === 'activity' ? (
        <FormField label={t('admin.f_subcategory')}>
          <ChoiceRow options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
        </FormField>
      ) : null}

      <FormField label={t('admin.f_name')}>
        <Input value={name} onChangeText={setName} placeholder="Le Jardin de Marrakech" />
      </FormField>

      <FormField label={t('admin.f_slug')}>
        <Input
          value={slug}
          onChangeText={setSlug}
          placeholder="le-jardin-de-marrakech"
          autoCapitalize="none"
        />
      </FormField>

      <FormField label={t('admin.f_description')}>
        <Input
          value={description}
          onChangeText={setDescription}
          placeholder={t('admin.f_desc_ph')}
          multiline
          style={styles.multiline}
        />
      </FormField>

      <FormField label={t('admin.f_address')}>
        <Input value={address} onChangeText={setAddress} placeholder="12 rue de la Paix, 75002 Paris" />
      </FormField>

      <FormField label={t('admin.f_arrondissement')}>
        <Input
          value={arrondissement}
          onChangeText={setArrondissement}
          placeholder="2"
          keyboardType="number-pad"
        />
      </FormField>

      <FormField label={t('admin.f_city')}>
        <Input value={city} onChangeText={setCity} placeholder="Paris" />
      </FormField>

      <FormField label={t('admin.f_latitude')}>
        <Input value={latitude} onChangeText={setLatitude} placeholder="48.8698" keyboardType="numbers-and-punctuation" />
      </FormField>

      <FormField label={t('admin.f_longitude')}>
        <Input value={longitude} onChangeText={setLongitude} placeholder="2.3309" keyboardType="numbers-and-punctuation" />
      </FormField>

      <FormField label={t('admin.f_halal_level')}>
        <ChoiceRow
          options={[
            { value: null, label: t('admin.f_halal_none') },
            ...HALAL_LEVEL_OPTIONS.map((level) => ({ value: level, label: String(level) })),
          ]}
          value={halalLevel}
          onChange={setHalalLevel}
        />
      </FormField>

      <FormField label={t('admin.f_hours')}>
        <OpeningHoursEditor value={openingHours} onChange={setOpeningHours} />
      </FormField>

      <SwitchField label={t('admin.f_serves_alcohol')} value={servesAlcohol} onChange={setServesAlcohol} />
      <SwitchField label={t('admin.f_prayer_room')} value={prayerRoom} onChange={setPrayerRoom} />
      <SwitchField label={t('admin.f_published')} value={published} onChange={setPublished} />

      {error ? (
        <ThemedText style={{ color: theme.destructive }} type="small">
          {error}
        </ThemedText>
      ) : null}

      <Button onPress={() => void handleSubmit()} loading={submitting}>
        {submitLabel}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.four,
    gap: Spacing.four,
  },
  field: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  choiceChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
});
