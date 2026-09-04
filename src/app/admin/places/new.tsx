import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { PlaceForm } from '@/components/admin/place-form';
import { ThemedView } from '@/components/themed-view';
import { adminPlacesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { CreatePlaceInput } from '@/lib/types';

export default function NewPlaceScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();

  async function handleSubmit(dto: CreatePlaceInput) {
    await adminPlacesApi.create(dto, accessToken!);
    await queryClient.invalidateQueries({ queryKey: ['admin-places'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    router.back();
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <PlaceForm submitLabel={t('admin.create_place')} onSubmit={handleSubmit} />
    </ThemedView>
  );
}
