import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { ApiError } from '@/lib/types';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await login(email, password);
      router.back();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t('common.generic_error');
      Alert.alert(t('auth.login_failed'), msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.hint}>
        {t('common.email')}
      </ThemedText>
      <Input
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <ThemedText themeColor="textSecondary" style={styles.hint}>
        {t('common.password')}
      </ThemedText>
      <Input
        secureTextEntry
        autoComplete="current-password"
        value={password}
        onChangeText={setPassword}
      />

      <Button onPress={() => void handleSubmit()} loading={loading} disabled={!email || !password}>
        {t('auth.sign_in')}
      </Button>

      <Button variant="ghost" onPress={() => router.replace('/auth/register')}>
        {t('auth.no_account')}
      </Button>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  hint: {
    marginTop: Spacing.two,
  },
});
