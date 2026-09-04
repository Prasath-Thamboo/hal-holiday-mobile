import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';

export default function AdminLayout() {
  const { user, isLoading } = useAuth();
  const { t } = useI18n();

  if (isLoading) return null;
  if (!user || user.role !== 'admin') return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: t('admin.title') }} />
      <Stack.Screen name="places/index" options={{ title: t('admin.nav_places') }} />
      <Stack.Screen name="places/new" options={{ title: t('admin.nav_place_new') }} />
      <Stack.Screen name="places/[id]" options={{ title: t('admin.nav_place_edit') }} />
      <Stack.Screen name="promos/index" options={{ title: t('admin.nav_promos') }} />
      <Stack.Screen name="promos/new" options={{ title: t('admin.nav_promo_new') }} />
      <Stack.Screen name="promos/[id]" options={{ title: t('admin.nav_promo_edit') }} />
      <Stack.Screen name="users/index" options={{ title: t('admin.nav_users') }} />
    </Stack>
  );
}
