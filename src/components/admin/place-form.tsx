import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';

import { OpeningHoursEditor } from '@/components/admin/opening-hours-editor';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CreatePlaceInput, OpeningHours, Place, PlaceCategory, PlaceType } from '@/lib/types';

const TYPE_OPTIONS: { value: PlaceType; label: string }[] = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'mosque', label: 'Mosquée' },
  { value: 'activity', label: 'Activité' },
];

const CATEGORY_OPTIONS: { value: PlaceCategory | null; label: string }[] = [
  { value: null, label: 'Non renseignée' },
  { value: 'touristique', label: 'Touristique' },
  { value: 'divertissement', label: 'Divertissement' },
];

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
      setError('Nom, slug et adresse sont obligatoires.');
      return;
    }
    if (Number.isNaN(arrondissementNum) || Number.isNaN(latitudeNum) || Number.isNaN(longitudeNum)) {
      setError('Arrondissement, latitude et longitude doivent être des nombres.');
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
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FormField label="Type">
        <ChoiceRow options={TYPE_OPTIONS} value={type} onChange={setType} />
      </FormField>

      {type === 'activity' ? (
        <FormField label="Sous-catégorie">
          <ChoiceRow options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
        </FormField>
      ) : null}

      <FormField label="Nom">
        <Input value={name} onChangeText={setName} placeholder="Le Jardin de Marrakech" />
      </FormField>

      <FormField label="Slug">
        <Input
          value={slug}
          onChangeText={setSlug}
          placeholder="le-jardin-de-marrakech"
          autoCapitalize="none"
        />
      </FormField>

      <FormField label="Description">
        <Input
          value={description}
          onChangeText={setDescription}
          placeholder="Description du lieu…"
          multiline
          style={styles.multiline}
        />
      </FormField>

      <FormField label="Adresse">
        <Input value={address} onChangeText={setAddress} placeholder="12 rue de la Paix, 75002 Paris" />
      </FormField>

      <FormField label="Arrondissement (1-20)">
        <Input
          value={arrondissement}
          onChangeText={setArrondissement}
          placeholder="2"
          keyboardType="number-pad"
        />
      </FormField>

      <FormField label="Ville">
        <Input value={city} onChangeText={setCity} placeholder="Paris" />
      </FormField>

      <FormField label="Latitude">
        <Input value={latitude} onChangeText={setLatitude} placeholder="48.8698" keyboardType="numbers-and-punctuation" />
      </FormField>

      <FormField label="Longitude">
        <Input value={longitude} onChangeText={setLongitude} placeholder="2.3309" keyboardType="numbers-and-punctuation" />
      </FormField>

      <FormField label="Niveau halal">
        <ChoiceRow
          options={[
            { value: null, label: 'Non défini' },
            ...HALAL_LEVEL_OPTIONS.map((level) => ({ value: level, label: String(level) })),
          ]}
          value={halalLevel}
          onChange={setHalalLevel}
        />
      </FormField>

      <FormField label="Horaires d'ouverture">
        <OpeningHoursEditor value={openingHours} onChange={setOpeningHours} />
      </FormField>

      <SwitchField label="Sert de l'alcool" value={servesAlcohol} onChange={setServesAlcohol} />
      <SwitchField label="Salle de prière" value={prayerRoom} onChange={setPrayerRoom} />
      <SwitchField label="Publié" value={published} onChange={setPublished} />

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
