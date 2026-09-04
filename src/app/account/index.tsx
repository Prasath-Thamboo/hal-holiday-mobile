import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usersMeApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/dictionaries';
import { ApiError, type NotificationPreferences } from '@/lib/types';

type Translate = (key: string, params?: Record<string, string | number>) => string;

export default function AccountScreen() {
  const { user, accessToken, refreshUser, logout } = useAuth();
  const router = useRouter();
  const { t } = useI18n();

  if (!user || !accessToken) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Section title={t('account.section_preferences')}>
        <PreferencesForm
          token={accessToken}
          language={user.language}
          halalStrictnessPreference={user.halalStrictnessPreference}
          notificationPreferences={user.notificationPreferences}
          onSaved={() => void refreshUser()}
        />
      </Section>

      <Section title={t('account.section_email')}>
        <EmailForm token={accessToken} currentEmail={user.email} onSaved={() => void refreshUser()} />
      </Section>

      <Section title={t('account.section_password')}>
        <PasswordForm token={accessToken} />
      </Section>

      <Section title={t('account.section_phone')}>
        <PhoneForm token={accessToken} currentPhone={user.phoneNumber} onSaved={() => void refreshUser()} />
      </Section>

      <Section title={t('account.section_gdpr')}>
        <RgpdExport token={accessToken} />
      </Section>

      <Section title={t('account.section_delete')} danger>
        <DeleteAccount token={accessToken} onDeleted={() => void logout()} />
      </Section>

      <ThemedView style={styles.legalLinks}>
        <ThemedText type="link" themeColor="primary" onPress={() => router.push('/legal/privacy')}>
          {t('legal.privacy_title')}
        </ThemedText>
        <ThemedText type="link" themeColor="primary" onPress={() => router.push('/legal/terms')}>
          {t('legal.terms_title')}
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

function Section({ title, danger, children }: { title: string; danger?: boolean; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <ThemedView type="backgroundElement" style={[styles.card, danger && { borderWidth: 1, borderColor: theme.destructive }]}>
      <ThemedText type="smallBold" style={danger ? { color: theme.destructive } : undefined}>
        {title}
      </ThemedText>
      {children}
    </ThemedView>
  );
}

function alertError(t: Translate, err: unknown) {
  Alert.alert(t('common.error'), err instanceof ApiError ? err.message : t('common.generic_error'));
}

// ── Préférences ────────────────────────────────────────────────────────────

function PreferencesForm({
  token,
  language,
  halalStrictnessPreference,
  notificationPreferences,
  onSaved,
}: {
  token: string;
  language: string;
  halalStrictnessPreference: number | null;
  notificationPreferences: NotificationPreferences;
  onSaved: () => void;
}) {
  const theme = useTheme();
  const { t, setLocale } = useI18n();
  const [lang, setLang] = useState(language);
  const [halal, setHalal] = useState<number | null>(halalStrictnessPreference);
  const [notifs, setNotifs] = useState(notificationPreferences);
  const [saving, setSaving] = useState(false);

  async function save(partial: {
    language?: string;
    halalStrictnessPreference?: number;
    notificationPreferences?: Partial<NotificationPreferences>;
  }) {
    setSaving(true);
    try {
      await usersMeApi.updatePreferences(partial, token);
      onSaved();
    } catch (err) {
      alertError(t, err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <ThemedText type="small" themeColor="textSecondary">
        {t('profile.language')}
      </ThemedText>
      <ThemedView style={styles.chipRow}>
        {(['fr', 'en'] as const).map((code) => (
          <Pressable
            key={code}
            disabled={saving}
            onPress={() => {
              setLang(code);
              setLocale(code as Locale); // bascule immédiate de l'UI
              void save({ language: code });
            }}
            style={[
              styles.chip,
              { borderColor: theme.border },
              lang === code && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}>
            <ThemedText type="small" style={{ color: lang === code ? theme.onPrimary : theme.text }}>
              {code === 'fr' ? 'Français' : 'English'}
            </ThemedText>
          </Pressable>
        ))}
      </ThemedView>

      <ThemedText type="small" themeColor="textSecondary" style={styles.fieldSpacing}>
        {t('profile.halal_default')}
      </ThemedText>
      <ThemedView style={styles.chipRow}>
        {[1, 2, 3, 4].map((level) => (
          <Pressable
            key={level}
            disabled={saving}
            onPress={() => {
              setHalal(level);
              void save({ halalStrictnessPreference: level });
            }}
            style={[
              styles.chip,
              { borderColor: theme.border },
              halal === level && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}>
            <ThemedText type="small" style={{ color: halal === level ? theme.onPrimary : theme.text }}>
              {level} · {t(`account.halal_${level}`)}
            </ThemedText>
          </Pressable>
        ))}
      </ThemedView>

      <ThemedView style={styles.notifRow}>
        <ThemedText type="small">{t('account.notif_promos')}</ThemedText>
        <Switch
          value={notifs.promos}
          disabled={saving}
          onValueChange={(v) => {
            setNotifs((n) => ({ ...n, promos: v }));
            void save({ notificationPreferences: { promos: v } });
          }}
        />
      </ThemedView>
      <ThemedView style={styles.notifRow}>
        <ThemedText type="small">{t('account.notif_planning')}</ThemedText>
        <Switch
          value={notifs.planning_reminders}
          disabled={saving}
          onValueChange={(v) => {
            setNotifs((n) => ({ ...n, planning_reminders: v }));
            void save({ notificationPreferences: { planning_reminders: v } });
          }}
        />
      </ThemedView>
      <ThemedView style={styles.notifRow}>
        <ThemedText type="small">{t('account.notif_prayer')}</ThemedText>
        <Switch
          value={notifs.prayer_times}
          disabled={saving}
          onValueChange={(v) => {
            setNotifs((n) => ({ ...n, prayer_times: v }));
            void save({ notificationPreferences: { prayer_times: v } });
          }}
        />
      </ThemedView>
    </ThemedView>
  );
}

// ── Email ─────────────────────────────────────────────────────────────────

function EmailForm({ token, currentEmail, onSaved }: { token: string; currentEmail: string; onSaved: () => void }) {
  const { t } = useI18n();
  const [newEmail, setNewEmail] = useState(currentEmail);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await usersMeApi.updateEmail(newEmail, password, token);
      setPassword('');
      onSaved();
      Alert.alert(t('account.email_updated'));
    } catch (err) {
      alertError(t, err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <Input autoCapitalize="none" keyboardType="email-address" value={newEmail} onChangeText={setNewEmail} />
      <Input
        placeholder={t('account.current_password')}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button onPress={() => void submit()} loading={loading} disabled={!newEmail || !password}>
        {t('account.update_email')}
      </Button>
    </ThemedView>
  );
}

// ── Mot de passe ──────────────────────────────────────────────────────────

function PasswordForm({ token }: { token: string }) {
  const { t } = useI18n();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (newPassword.length < 8) {
      Alert.alert(t('account.password_min'));
      return;
    }
    setLoading(true);
    try {
      await usersMeApi.updatePassword(currentPassword, newPassword, token);
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert(t('account.password_updated'));
    } catch (err) {
      alertError(t, err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <Input placeholder={t('account.current_password')} secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} />
      <Input placeholder={t('account.new_password')} secureTextEntry value={newPassword} onChangeText={setNewPassword} />
      <Button onPress={() => void submit()} loading={loading} disabled={!currentPassword || newPassword.length < 8}>
        {t('account.change_password')}
      </Button>
    </ThemedView>
  );
}

// ── Téléphone ─────────────────────────────────────────────────────────────

function PhoneForm({
  token,
  currentPhone,
  onSaved,
}: {
  token: string;
  currentPhone: string | null;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const [phone, setPhone] = useState(currentPhone ?? '');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await usersMeApi.updatePhone(phone.trim() === '' ? null : phone.trim(), token);
      onSaved();
      Alert.alert(t('account.phone_updated'));
    } catch (err) {
      alertError(t, err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <Input placeholder="+33612345678" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Button onPress={() => void submit()} loading={loading}>
        {t('common.save')}
      </Button>
    </ThemedView>
  );
}

// ── RGPD : export ─────────────────────────────────────────────────────────

function RgpdExport({ token }: { token: string }) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const data = await usersMeApi.exportData(token);
      await Share.share({
        title: t('account.gdpr_share_title'),
        message: JSON.stringify(data, null, 2),
      });
    } catch (err) {
      alertError(t, err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <ThemedText type="small" themeColor="textSecondary">
        {t('account.gdpr_hint')}
      </ThemedText>
      <Button variant="outline" onPress={() => void handleExport()} loading={loading}>
        {t('account.gdpr_download')}
      </Button>
    </ThemedView>
  );
}

// ── Suppression ───────────────────────────────────────────────────────────

function DeleteAccount({ token, onDeleted }: { token: string; onDeleted: () => void }) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await usersMeApi.deleteAccount(password, token);
      onDeleted();
    } catch (err) {
      alertError(t, err);
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.formGap}>
      <ThemedText type="small" themeColor="textSecondary">
        {t('account.delete_hint')}
      </ThemedText>
      {!confirming ? (
        <Button variant="destructive" onPress={() => setConfirming(true)}>
          {t('account.delete_cta')}
        </Button>
      ) : (
        <>
          <Input placeholder={t('account.delete_confirm_placeholder')} secureTextEntry value={password} onChangeText={setPassword} />
          <Button variant="destructive" onPress={() => void submit()} loading={loading} disabled={!password}>
            {t('account.delete_confirm_cta')}
          </Button>
          <Button variant="ghost" onPress={() => setConfirming(false)}>
            {t('common.cancel')}
          </Button>
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.four,
    gap: Spacing.four,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  formGap: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  fieldSpacing: {
    marginTop: Spacing.two,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.four,
    borderWidth: 1,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  legalLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.three,
    backgroundColor: 'transparent',
  },
});
