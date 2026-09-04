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
import { useI18n } from '@/lib/i18n';
import { ApiError } from '@/lib/types';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const { t } = useI18n();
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
      const msg = err instanceof ApiError ? err.message : t('common.generic_error');
      Alert.alert(t('auth.register_failed'), msg);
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
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      <ThemedText type="small" themeColor="textSecondary">
        {t('auth.min_password')}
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
          {t('auth.consent_prefix')}
          <ThemedText type="small" themeColor="primary" onPress={() => router.push('/legal/terms')}>
            {t('auth.consent_terms')}
          </ThemedText>
          {t('auth.consent_and')}
          <ThemedText type="small" themeColor="primary" onPress={() => router.push('/legal/privacy')}>
            {t('auth.consent_privacy')}
          </ThemedText>
          {t('auth.consent_suffix')}
        </ThemedText>
      </Pressable>

      <Button
        onPress={() => void handleSubmit()}
        loading={loading}
        disabled={!email || password.length < 8 || !acceptedTerms}>
        {t('auth.create_my_account')}
      </Button>

      <Button variant="ghost" onPress={() => router.replace('/auth/login')}>
        {t('auth.have_account')}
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
