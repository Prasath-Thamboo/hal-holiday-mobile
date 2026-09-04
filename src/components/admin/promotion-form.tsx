import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { adminPlacesApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import type { CreatePromotionInput, Promotion } from '@/lib/types';

interface Props {
  initialValue?: Promotion;
  submitLabel: string;
  onSubmit: (dto: CreatePromotionInput) => Promise<void>;
}

export function PromotionForm({ initialValue, submitLabel, onSubmit }: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const [placeId, setPlaceId] = useState(initialValue?.placeId ?? '');
  const [placeQuery, setPlaceQuery] = useState('');
  const [title, setTitle] = useState(initialValue?.title ?? '');
  const [description, setDescription] = useState(initialValue?.description ?? '');
  const [imageUrl, setImageUrl] = useState(initialValue?.imageUrl ?? '');
  const [startDate, setStartDate] = useState(initialValue?.startDate ?? '');
  const [endDate, setEndDate] = useState(initialValue?.endDate ?? '');
  const [code, setCode] = useState(initialValue?.code ?? '');
  const [active, setActive] = useState(initialValue?.active ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: places } = useQuery({
    queryKey: ['admin-places', 'promo-picker', placeQuery],
    queryFn: () => adminPlacesApi.list({ limit: 20, search: placeQuery || undefined }),
  });

  const selectedName =
    initialValue?.place.name ??
    places?.data.find((p) => p.id === placeId)?.name ??
    '';

  async function handleSubmit() {
    setError(null);
    if (!placeId) return setError(t('admin.p_err_pick_place'));
    if (!title.trim()) return setError(t('admin.p_err_title'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      return setError(t('admin.p_err_dates'));
    }
    setSubmitting(true);
    try {
      await onSubmit({
        placeId,
        title: title.trim(),
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        startDate,
        endDate,
        code: code.trim() || undefined,
        active,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.generic_error'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="smallBold">{t('admin.p_partner_place')}</ThemedText>
      {placeId ? (
        <ThemedText type="small" themeColor="textSecondary">
          {t('admin.p_selected', { name: selectedName || placeId })}
        </ThemedText>
      ) : null}
      <Input
        value={placeQuery}
        onChangeText={setPlaceQuery}
        placeholder={t('admin.p_search_place_ph')}
        autoCapitalize="none"
      />
      {places?.data.map((p) => (
        <Pressable key={p.id} onPress={() => setPlaceId(p.id)}>
          <ThemedView
            type={placeId === p.id ? 'primary' : 'backgroundElement'}
            style={styles.placeRow}>
            <ThemedText
              type="small"
              style={{ color: placeId === p.id ? theme.onPrimary : theme.text }}>
              {p.name} ({p.arrondissement}e)
            </ThemedText>
          </ThemedView>
        </Pressable>
      ))}

      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_title')}
      </ThemedText>
      <Input value={title} onChangeText={setTitle} placeholder="-20% le midi" />

      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_description')}
      </ThemedText>
      <Input
        value={description}
        onChangeText={setDescription}
        placeholder="…"
        multiline
        style={styles.multiline}
      />

      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_image')}
      </ThemedText>
      <Input value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" />

      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_start')}
      </ThemedText>
      <Input value={startDate} onChangeText={setStartDate} autoCapitalize="none" placeholder="2026-05-01" />
      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_end')}
      </ThemedText>
      <Input value={endDate} onChangeText={setEndDate} autoCapitalize="none" placeholder="2026-06-30" />

      <ThemedText type="smallBold" style={styles.spaced}>
        {t('admin.p_code')}
      </ThemedText>
      <Input value={code} onChangeText={setCode} autoCapitalize="characters" />

      <ThemedView style={styles.switchRow}>
        <ThemedText type="smallBold">{t('admin.p_active')}</ThemedText>
        <Switch
          value={active}
          onValueChange={setActive}
          trackColor={{ true: theme.primary }}
          thumbColor={theme.onPrimary}
        />
      </ThemedView>

      {error ? (
        <ThemedText type="small" style={{ color: theme.destructive }}>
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
  container: { padding: Spacing.four, gap: Spacing.two },
  spaced: { marginTop: Spacing.two },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  placeRow: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.three,
    backgroundColor: 'transparent',
  },
});
