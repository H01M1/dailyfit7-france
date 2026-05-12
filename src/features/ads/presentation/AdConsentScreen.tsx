import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockAdConsent } from '../application/MockAdConsentProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'AdConsent'>;

function copy(locale: Locale) {
  if (locale === 'fr') {
    return {
      title: 'Préférences publicitaires',
      description:
        'DailyFit7 peut afficher des publicités. Vous choisissez si elles peuvent être personnalisées.',
      euNote: 'Votre choix est enregistré sur cet appareil et peut être modifié plus tard dans les réglages.',
      accept: 'Accepter les publicités personnalisées',
      nonPersonalized: 'Continuer sans publicités personnalisées',
      manage: 'Gérer mes choix',
      manageTitle: 'Vos choix',
      personalizedTitle: 'Publicités personnalisées',
      personalizedText: 'Des annonces peuvent être adaptées à vos centres d’intérêt.',
      nonPersonalizedTitle: 'Sans personnalisation',
      nonPersonalizedText: 'Des annonces peuvent apparaître, mais elles ne sont pas personnalisées.',
    };
  }

  if (locale === 'ja') {
    return {
      title: '広告設定',
      description: 'DailyFit7では広告が表示される場合があります。パーソナライズ広告を使うか選べます。',
      euNote: 'この選択は端末に保存され、あとで設定から変更できます。',
      accept: 'パーソナライズ広告を許可',
      nonPersonalized: 'パーソナライズ広告なしで続ける',
      manage: '選択を管理',
      manageTitle: '選択内容',
      personalizedTitle: 'パーソナライズ広告',
      personalizedText: '興味に合わせた広告が表示される場合があります。',
      nonPersonalizedTitle: 'パーソナライズなし',
      nonPersonalizedText: '広告は表示される場合がありますが、パーソナライズされません。',
    };
  }

  return {
    title: 'Ad preferences',
    description: 'DailyFit7 may show ads. You choose whether they can be personalized.',
    euNote: 'Your choice is saved on this device and can be changed later in settings.',
    accept: 'Accept personalized ads',
    nonPersonalized: 'Continue without personalized ads',
    manage: 'Manage choices',
    manageTitle: 'Your choices',
    personalizedTitle: 'Personalized ads',
    personalizedText: 'Ads may be adapted to your interests.',
    nonPersonalizedTitle: 'Without personalization',
    nonPersonalizedText: 'Ads may appear, but they are not personalized.',
  };
}

export function AdConsentScreen({ navigation, route }: Props) {
  const { locale } = useI18n();
  const labels = copy(locale);
  const [showChoices, setShowChoices] = useState(false);
  const { grantAdConsent, useNonPersonalizedAds } = useMockAdConsent();

  function finishConsent() {
    if (route.params?.nextRoute === 'EmailAuth') {
      const availableRoutes = navigation.getState().routeNames;

      if (availableRoutes.includes('EmailAuth')) {
        navigation.navigate('EmailAuth');
        return;
      }
    }

    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    const availableRoutes = navigation.getState().routeNames;

    if (availableRoutes.includes('MainTabs')) {
      navigation.navigate('MainTabs');
    }
  }

  function acceptPersonalizedAds() {
    grantAdConsent();
    finishConsent();
  }

  function continueWithoutPersonalizedAds() {
    useNonPersonalizedAds();
    finishConsent();
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.screenContent}>
        <View style={styles.inner}>
          <View style={styles.headerCard}>
            <Text style={styles.eyebrow}>DailyFit7 France</Text>
            <Text style={styles.title}>{labels.title}</Text>
            <Text style={styles.description}>{labels.description}</Text>
            <Text style={styles.note}>{labels.euNote}</Text>
          </View>

          {showChoices ? (
            <View style={styles.choicesCard}>
              <Text style={styles.sectionTitle}>{labels.manageTitle}</Text>
              <ChoiceRow title={labels.personalizedTitle} text={labels.personalizedText} />
              <ChoiceRow title={labels.nonPersonalizedTitle} text={labels.nonPersonalizedText} />
            </View>
          ) : null}

          <View style={styles.actions}>
            <PrimaryButton label={labels.accept} onPress={acceptPersonalizedAds} />
            <SecondaryButton label={labels.nonPersonalized} onPress={continueWithoutPersonalizedAds} />
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowChoices((current) => !current)}
              style={styles.manageButton}
            >
              <Text style={styles.manageButtonText}>{labels.manage}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ChoiceRow({ text, title }: { text: string; title: string }) {
  return (
    <View style={styles.choiceRow}>
      <View style={styles.choiceBadge} />
      <View style={styles.choiceTextWrap}>
        <Text style={styles.choiceTitle}>{title}</Text>
        <Text style={styles.choiceText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: appTheme.colors.surface,
    flex: 1,
  },
  screenContent: {
    backgroundColor: appTheme.colors.surface,
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.lg,
  },
  inner: {
    gap: appTheme.spacing.lg,
  },
  headerCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  eyebrow: {
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '900',
    lineHeight: 23,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.text,
  },
  note: {
    backgroundColor: appTheme.colors.accentLight,
    borderRadius: appTheme.radius.md,
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 25,
    padding: appTheme.spacing.md,
  },
  choicesCard: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  choiceRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  choiceBadge: {
    backgroundColor: appTheme.colors.accent,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    marginTop: 5,
    width: 20,
  },
  choiceTextWrap: {
    flex: 1,
    gap: appTheme.spacing.xs,
  },
  choiceTitle: {
    color: appTheme.colors.text,
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 25,
  },
  choiceText: {
    color: appTheme.colors.mutedText,
    fontSize: 17,
    lineHeight: 25,
  },
  actions: {
    gap: appTheme.spacing.md,
  },
  manageButton: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.md,
  },
  manageButtonText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
    textAlign: 'center',
  },
});
