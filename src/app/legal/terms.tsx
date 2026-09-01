import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

const SECTIONS = [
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
];

export default function TermsScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedText type="subtitle">Conditions d&apos;utilisation</ThemedText>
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
