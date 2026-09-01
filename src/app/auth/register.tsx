import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth-context';
import { ApiError } from '@/lib/types';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await register(email, password, acceptedTerms);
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

      <Pressable style={styles.consentRow} onPress={() => setAcceptedTerms((v) => !v)}>
        <ThemedView
          style={[
            styles.checkbox,
            { borderColor: theme.border },
            acceptedTerms && { backgroundColor: theme.primary, borderColor: theme.primary },
          ]}>
          {acceptedTerms ? (
            <ThemedText style={{ color: theme.onPrimary, fontSize: 12, fontWeight: '700' }}>✓</ThemedText>
          ) : null}
        </ThemedView>
        <ThemedText type="small" themeColor="textSecondary" style={styles.consentText}>
          J&apos;accepte les{' '}
          <ThemedText type="small" themeColor="primary" onPress={() => router.push('/legal/terms')}>
            conditions d&apos;utilisation
          </ThemedText>{' '}
          et la{' '}
          <ThemedText type="small" themeColor="primary" onPress={() => router.push('/legal/privacy')}>
            politique de confidentialité
          </ThemedText>
          .
        </ThemedText>
      </Pressable>

      <Button
        onPress={() => void handleSubmit()}
        loading={loading}
        disabled={!email || password.length < 8 || !acceptedTerms}>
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
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    marginVertical: Spacing.two,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  consentText: {
    flex: 1,
  },
});
