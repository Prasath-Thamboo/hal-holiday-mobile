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
      title: '1. Objet',
      body: "Les présentes conditions générales d'utilisation (CGU) régissent l'accès et l'usage de l'application Hal Holiday, qui recense des lieux (restaurants, mosquées, activités) à Paris compatibles avec un mode de vie musulman.",
    },
    {
      title: '2. Création de compte',
      body: 'La création d\'un compte nécessite un email valide et un mot de passe. Vous êtes responsable de la confidentialité de vos identifiants et de toute activité effectuée depuis votre compte.',
    },
    {
      title: '3. Fiabilité des informations',
      body: "Les niveaux de rigueur halal affichés reflètent les informations disponibles au moment de la publication et n'engagent pas la responsabilité de Hal Holiday quant à leur exactitude absolue.",
    },
    {
      title: '4. Usage autorisé',
      body: "Vous vous engagez à utiliser l'application dans le respect des lois en vigueur et à ne pas en perturber le fonctionnement.",
    },
    {
      title: '5. Suppression de compte',
      body: "Vous pouvez supprimer votre compte à tout moment depuis l'onglet Profil. Cette action est définitive et entraîne la suppression de l'ensemble de vos données associées.",
    },
    {
      title: '6. Données personnelles',
      body: 'Le traitement de vos données personnelles est détaillé dans notre politique de confidentialité.',
    },
    {
      title: '7. Évolution des CGU',
      body: "Ces CGU peuvent évoluer. Toute modification substantielle vous sera notifiée avant sa prise d'effet.",
    },
  ],
  en: [
    {
      title: '1. Purpose',
      body: 'These terms of use govern access to and use of the Hal Holiday app, which lists places (restaurants, mosques, activities) in Paris compatible with a Muslim lifestyle.',
    },
    {
      title: '2. Account creation',
      body: 'Creating an account requires a valid email and a password. You are responsible for keeping your credentials confidential and for any activity carried out from your account.',
    },
    {
      title: '3. Reliability of information',
      body: 'The halal strictness levels shown reflect the information available at the time of publication and do not engage Hal Holiday’s liability as to their absolute accuracy.',
    },
    {
      title: '4. Permitted use',
      body: 'You agree to use the app in compliance with applicable laws and not to disrupt its operation.',
    },
    {
      title: '5. Account deletion',
      body: 'You can delete your account at any time from the Profile tab. This action is permanent and results in the deletion of all your associated data.',
    },
    {
      title: '6. Personal data',
      body: 'The processing of your personal data is detailed in our privacy policy.',
    },
    {
      title: '7. Changes to the terms',
      body: 'These terms may change. Any substantial modification will be notified to you before it takes effect.',
    },
  ],
};

export default function TermsScreen() {
  const { t, locale } = useI18n();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="subtitle">{t('legal.terms_title')}</ThemedText>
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
