import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/lib/auth-context';

export default function AdminLayout() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user || user.role !== 'admin') return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: 'Administration' }} />
      <Stack.Screen name="places/index" options={{ title: 'Lieux' }} />
      <Stack.Screen name="places/new" options={{ title: 'Nouveau lieu' }} />
      <Stack.Screen name="places/[id]" options={{ title: 'Modifier le lieu' }} />
      <Stack.Screen name="promos/index" options={{ title: 'Promotions' }} />
      <Stack.Screen name="promos/new" options={{ title: 'Nouvelle promotion' }} />
      <Stack.Screen name="promos/[id]" options={{ title: 'Modifier la promotion' }} />
      <Stack.Screen name="users/index" options={{ title: 'Utilisateurs' }} />
    </Stack>
  );
}
