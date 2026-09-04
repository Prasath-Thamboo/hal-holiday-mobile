import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/dictionaries';

type Section = { title: string; body: string };

const SECTIONS: Record<Locale, Section[]> = {
  fr: [
    {
      title: '1. Qui sommes-nous',
      body: "Hal Holiday est une application qui aide ses utilisateurs à préparer un séjour à Paris en recensant des lieux compatibles avec un mode de vie musulman (restaurants, mosquées, activités). Ce document décrit les données que nous collectons et l'usage que nous en faisons, conformément au RGPD.",
    },
    {
      title: '2. Données collectées',
      body: '• Email et mot de passe (haché)\n• Numéro de téléphone, si renseigné\n• Préférences : langue, rigueur halal, notifications\n• Lieux favoris et séjours/plannings créés\n• Position géographique, si autorisée, jamais stockée côté serveur',
    },
    {
      title: '3. Finalité et base légale',
      body: "Ces données servent à faire fonctionner votre compte et personnaliser votre expérience (filtre de rigueur halal, langue). Le traitement repose sur l'exécution du contrat qui nous lie et, pour les notifications optionnelles, sur votre consentement.",
    },
    {
      title: '4. Conservation',
      body: 'Vos données sont conservées tant que votre compte est actif. En cas de suppression de compte, vos données personnelles et associées sont supprimées immédiatement et définitivement.',
    },
    {
      title: '5. Vos droits',
      body: "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation et de portabilité de vos données. Depuis l'onglet Profil, vous pouvez télécharger vos données, modifier votre email/mot de passe/téléphone, ou supprimer définitivement votre compte.",
    },
    {
      title: '6. Partage des données',
      body: 'Nous ne vendons ni ne partageons vos données personnelles avec des tiers à des fins commerciales.',
    },
    {
      title: '7. Contact',
      body: 'Pour toute question relative à vos données : contact@halholiday.fr',
    },
  ],
  en: [
    {
      title: '1. Who we are',
      body: 'Hal Holiday is an app that helps its users plan a trip to Paris by listing places compatible with a Muslim lifestyle (restaurants, mosques, activities). This document describes the data we collect and how we use it, in accordance with the GDPR.',
    },
    {
      title: '2. Data we collect',
      body: '• Email and password (hashed)\n• Phone number, if provided\n• Preferences: language, halal strictness, notifications\n• Favorite places and trips/plans you create\n• Location, if allowed, never stored server-side',
    },
    {
      title: '3. Purpose and legal basis',
      body: 'This data is used to run your account and personalise your experience (halal strictness filter, language). Processing is based on the performance of our contract with you and, for optional notifications, on your consent.',
    },
    {
      title: '4. Retention',
      body: 'Your data is kept for as long as your account is active. If you delete your account, your personal and associated data is deleted immediately and permanently.',
    },
    {
      title: '5. Your rights',
      body: 'You have the right to access, rectify, erase, restrict and port your data. From the Profile tab you can download your data, change your email/password/phone, or permanently delete your account.',
    },
    {
      title: '6. Data sharing',
      body: 'We do not sell or share your personal data with third parties for commercial purposes.',
    },
    {
      title: '7. Contact',
      body: 'For any question about your data: contact@halholiday.fr',
    },
  ],
};

export default function PrivacyScreen() {
  const { t, locale } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="subtitle">{t('legal.privacy_title')}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.updated}>
        {t('legal.updated')}
      </ThemedText>
      {SECTIONS[locale].map((s) => (
        <ThemedView key={s.title} style={styles.section}>
          <ThemedText type="smallBold">{s.title}</ThemedText>
          <ThemedText themeColor="textSecondary">{s.body}</ThemedText>
        </ThemedView>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.four,
    gap: Spacing.four,
  },
  updated: {
    marginTop: -Spacing.two,
  },
  section: {
    gap: Spacing.one,
  },
});
