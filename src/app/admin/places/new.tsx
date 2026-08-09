import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { PlaceForm } from '@/components/admin/place-form';
import { ThemedView } from '@/components/themed-view';
import { adminPlacesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { CreatePlaceInput } from '@/lib/types';

export default function NewPlaceScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleSubmit(dto: CreatePlaceInput) {
    await adminPlacesApi.create(dto, accessToken!);
    await queryClient.invalidateQueries({ queryKey: ['admin-places'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    router.back();
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <PlaceForm submitLabel="Créer le lieu" onSubmit={handleSubmit} />
    </ThemedView>
  );
}
