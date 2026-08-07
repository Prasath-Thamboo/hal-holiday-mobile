import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function ProfileScreen() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (isLoading) return null;

  if (!user) {
    return (
      <ThemedView style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ThemedText type="subtitle">Profil</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.hint}>
          Connectez-vous pour accéder à votre compte.
        </ThemedText>
        <ThemedView style={styles.buttonGroup}>
          <Button onPress={() => router.push('/auth/login')}>Se connecter</Button>
          <Button variant="outline" onPress={() => router.push('/auth/register')}>
            Créer un compte
          </Button>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.five }]}>
      <ThemedText type="subtitle">Profil</ThemedText>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">Email</ThemedText>
        <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
        <ThemedText type="smallBold" style={styles.roleLabel}>
          Rôle
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
        </ThemedText>
      </ThemedView>

      <Button variant="outline" onPress={() => void logout()}>
        Se déconnecter
      </Button>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    textAlign: 'center',
  },
  buttonGroup: {
    width: '100%',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: 2,
  },
  roleLabel: {
    marginTop: Spacing.two,
  },
});
