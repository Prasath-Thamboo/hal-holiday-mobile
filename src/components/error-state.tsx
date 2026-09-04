import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/lib/i18n';

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  return (
    <ThemedView style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message ?? t('common.generic_error')}
      </ThemedText>
      <Button variant="outline" onPress={onRetry}>
        {t('common.retry')}
      </Button>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
    backgroundColor: 'transparent',
  },
  message: {
    textAlign: 'center',
  },
});
