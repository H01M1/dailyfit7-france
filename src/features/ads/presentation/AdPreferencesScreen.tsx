import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import type { AdConsentStatus } from '../domain/adConsent';
import { useMockAdConsent } from '../application/MockAdConsentProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'AdPreferences'>;

function copy(locale: Locale) {
  if (locale === 'fr') {
    return {
      title: 'Préférences publicitaires',
      description: 'Vous pouvez revoir ou modifier votre choix pour les publicités personnalisées.',
      currentChoice: 'Choix actuel',
      personalized: 'Publicités personnalisées',
      nonPersonalized: 'Sans publicités personnalisées',
      unknown: 'Aucun choix enregistré',
      accept: 'Accepter les publicités personnalisées',
      continueWithout: 'Continuer sans publicités personnalisées',
      changeOnConsentScreen: 'Voir les explications',
      reset: 'Réinitialiser le choix',
    };
  }

  if (locale === 'ja') {
    return {
      title: '広告設定',
      description: 'パーソナライズ広告の選択を確認・変更できます。',
      currentChoice: '現在の選択',
      personalized: 'パーソナライズ広告',
      nonPersonalized: 'パーソナライズ広告なし',
      unknown: '選択なし',
      accept: 'パーソナライズ広告を許可',
      continueWithout: 'パーソナライズ広告なしで続ける',
      changeOnConsentScreen: '説明を見る',
      reset: '選択をリセット',
    };
  }

  return {
    title: 'Ad preferences',
    description: 'You can review or change your personalized ads choice.',
    currentChoice: 'Current choice',
    personalized: 'Personalized ads',
    nonPersonalized: 'Without personalized ads',
    unknown: 'No choice saved',
    accept: 'Accept personalized ads',
    continueWithout: 'Continue without personalized ads',
    changeOnConsentScreen: 'View explanation',
    reset: 'Reset choice',
  };
}

function statusLabel(status: AdConsentStatus, labels: ReturnType<typeof copy>) {
  if (status === 'personalized') {
    return labels.personalized;
  }

  if (status === 'nonPersonalized' || status === 'declined') {
    return labels.nonPersonalized;
  }

  return labels.unknown;
}

export function AdPreferencesScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const labels = copy(locale);
  const { adConsentStatus, grantAdConsent, resetAdConsentForTesting, useNonPersonalizedAds } =
    useMockAdConsent();

  return (
    <AppScreen>
      <View style={styles.panel}>
        <Text style={styles.title}>{labels.title}</Text>
        <Text style={styles.description}>{labels.description}</Text>
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>{labels.currentChoice}</Text>
          <Text style={styles.status}>{statusLabel(adConsentStatus, labels)}</Text>
        </View>
      </View>
      <PrimaryButton label={labels.accept} onPress={grantAdConsent} />
      <SecondaryButton label={labels.continueWithout} onPress={useNonPersonalizedAds} />
      <SecondaryButton
        label={labels.changeOnConsentScreen}
        onPress={() => navigation.navigate('AdConsent')}
      />
      <SecondaryButton label={labels.reset} onPress={resetAdConsentForTesting} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
  },
  statusCard: {
    backgroundColor: appTheme.colors.accentLight,
    borderRadius: appTheme.radius.md,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
  },
  statusLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  status: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 27,
  },
});
