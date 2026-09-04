import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator } from 'react-native';

import { PromotionForm } from '@/components/admin/promotion-form';
import { ThemedView } from '@/components/themed-view';
import { promotionsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { CreatePromotionInput } from '@/lib/types';

export default function EditPromoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accessToken } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const { t } = useI18n();

  const { data: promo, isLoading } = useQuery({
    queryKey: ['promotion', id],
    queryFn: () => promotionsApi.get(id),
    enabled: !!id,
  });

  async function handleSubmit(dto: CreatePromotionInput) {
    await promotionsApi.update(id, dto, accessToken!);
    void qc.invalidateQueries({ queryKey: ['admin-promotions'] });
    void qc.invalidateQueries({ queryKey: ['promotion', id] });
    router.back();
  }

  if (isLoading || !promo) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <PromotionForm
      initialValue={promo}
      submitLabel={t('admin.update')}
      onSubmit={handleSubmit}
    />
  );
}
