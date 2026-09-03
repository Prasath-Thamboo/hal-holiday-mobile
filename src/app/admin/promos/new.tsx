import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { PromotionForm } from '@/components/admin/promotion-form';
import { promotionsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import type { CreatePromotionInput } from '@/lib/types';

export default function NewPromoScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();

  async function handleSubmit(dto: CreatePromotionInput) {
    await promotionsApi.create(dto, accessToken!);
    void qc.invalidateQueries({ queryKey: ['admin-promotions'] });
    router.back();
  }

  return <PromotionForm submitLabel="Créer la promotion" onSubmit={handleSubmit} />;
}
