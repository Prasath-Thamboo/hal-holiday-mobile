import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { PlaceForm } from '@/components/admin/place-form';
import { ErrorState } from '@/components/error-state';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { adminPlacesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { CreatePlaceInput } from '@/lib/types';

export default function EditPlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accessToken } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  const { data: place, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-place', id],
    queryFn: () => adminPlacesApi.get(id),
  });

  async function handleSubmit(dto: CreatePlaceInput) {
    await adminPlacesApi.update(id, dto, accessToken!);
    await queryClient.invalidateQueries({ queryKey: ['admin-places'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-place', id] });
    await queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    router.back();
  }

  if (isLoading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (isError || !place) {
    return (
      <ThemedView style={styles.centered}>
        <ErrorState message={t('admin.place_load_error')} onRetry={() => void refetch()} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <PlaceForm initialValue={place} submitLabel={t('common.save')} onSubmit={handleSubmit} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
});
