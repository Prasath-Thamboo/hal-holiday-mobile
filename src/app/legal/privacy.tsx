import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

const SECTIONS = [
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
];

export default function PrivacyScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="subtitle">Politique de confidentialité</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.updated}>
        Dernière mise à jour : 1er septembre 2026
      </ThemedText>
      {SECTIONS.map((s) => (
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
