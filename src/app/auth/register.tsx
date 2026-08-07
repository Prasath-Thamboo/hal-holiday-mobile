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

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await register(email, password);
      router.back();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Une erreur est survenue.';
      Alert.alert('Inscription impossible', msg);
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
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      <ThemedText type="small" themeColor="textSecondary">
        8 caractères minimum
      </ThemedText>

      <Button onPress={() => void handleSubmit()} loading={loading} disabled={!email || password.length < 8}>
        Créer mon compte
      </Button>

      <Button variant="ghost" onPress={() => router.replace('/auth/login')}>
        Déjà un compte ? Se connecter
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
