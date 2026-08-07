import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { ApiError } from '@/lib/types';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await login(email, password);
      router.back();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Une erreur est survenue.';
      Alert.alert('Connexion impossible', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.hint}>
        Email
      </ThemedText>
      <Input
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <ThemedText themeColor="textSecondary" style={styles.hint}>
        Mot de passe
      </ThemedText>
      <Input
        secureTextEntry
        autoComplete="current-password"
        value={password}
        onChangeText={setPassword}
      />

      <Button onPress={() => void handleSubmit()} loading={loading} disabled={!email || !password}>
        Se connecter
      </Button>

      <Button variant="ghost" onPress={() => router.replace('/auth/register')}>
        Pas encore de compte ? S’inscrire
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
