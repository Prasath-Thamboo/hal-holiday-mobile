import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { favoritesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';

export function FavoriteButton({ placeId, style }: { placeId: string; style?: ViewStyle }) {
  const theme = useTheme();
  const { user, accessToken } = useAuth();
  const { t } = useI18n();
  const queryClient = useQueryClient();

  const { data: favoriteIds } = useQuery({
    queryKey: ['favorite-ids'],
    queryFn: () => favoritesApi.ids(accessToken!),
    enabled: !!accessToken,
    staleTime: 30_000,
  });

  const isFavorite = favoriteIds?.includes(placeId) ?? false;

  const mutation = useMutation({
    mutationFn: () =>
      isFavorite ? favoritesApi.remove(placeId, accessToken!) : favoritesApi.add(placeId, accessToken!),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['favorite-ids'] });
      const previous = queryClient.getQueryData<string[]>(['favorite-ids']);
      queryClient.setQueryData<string[]>(['favorite-ids'], (prev = []) =>
        isFavorite ? prev.filter((id) => id !== placeId) : [...prev, placeId],
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['favorite-ids'], context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['favorite-ids'] });
      void queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  if (!user) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? t('favorites.remove_a11y') : t('favorites.add_a11y')}
      disabled={mutation.isPending}
      onPress={(e) => {
        e.stopPropagation();
        mutation.mutate();
      }}
      style={[styles.button, style, mutation.isPending && styles.pending]}>
      <ThemedText style={{ color: isFavorite ? theme.terracotta : theme.textSecondary, fontSize: 18 }}>
        {isFavorite ? '♥' : '♡'}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pending: {
    opacity: 0.6,
  },
});
