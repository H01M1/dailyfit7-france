import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockSubscription } from '../application/MockSubscriptionProvider';
import {
  defaultSubscriptionPackageIdentifier,
  subscriptionProducts,
} from '../config/subscriptionConfig';
import type { PricingOption } from '../domain/subscription';
import { FreeProComparison } from './FreeProComparison';

type Props = NativeStackScreenProps<RootStackParamList, 'Paywall'>;

function proValueHeadline(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Ce que Pro ajoute';
  if (locale === 'ja') return 'Proで使えること';
  return 'What Pro unlocks';
}

function proValueDescription(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Plus de séances, un plan simple, des graphiques et de la musique calme.';
  if (locale === 'ja') return '運動回数、7-Day Plan、グラフ、BGMが使えます。';
  return 'More sessions, a simple plan, charts, and calm music.';
}

function proFeatureList(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return [
      'Séances douces illimitées',
      'Votre plan sur 7 jours',
      '5 pistes BGM calmes',
      'Graphiques hebdomadaires, mensuels et annuels',
      'Conseil hebdomadaire',
    ];
  }

  if (locale === 'ja') {
    return [
      'やさしい運動し放題',
      'あなたの7-Day Plan',
      '落ち着いたBGM 5曲',
      '週間・月間・年間グラフ',
      '週間アドバイス',
    ];
  }

  return [
    'Unlimited gentle workouts',
    'Your 7-Day Plan',
    '5 calm background tracks',
    'Weekly, monthly, and yearly Progress Charts',
    'Weekly Advice',
  ];
}

export function PaywallScreen({ navigation, route }: Props) {
  const { locale, t } = useI18n();
  const { purchaseMockPlan, restorePurchasesPlaceholder } = useMockSubscription();
  const workoutId = route.params?.workoutId;

  function handleMockPurchase(option: PricingOption) {
    purchaseMockPlan(option.packageIdentifier);

    if (workoutId) {
      navigation.replace('WorkoutTimer', { workoutId });
      return;
    }

    navigation.replace('ProHub');
  }

  function handleRestore() {
    restorePurchasesPlaceholder();
    Alert.alert(t('subscriptions.restoreNotice'));
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{t('subscriptions.title')}</Text>
        <Text style={styles.description}>{t('subscriptions.optional')}</Text>
        {workoutId ? (
          <>
            <Text style={styles.limitTitle}>{t('subscriptions.freeLimitReachedTitle')}</Text>
            <Text style={styles.description}>{t('subscriptions.freeLimitReachedDescription')}</Text>
          </>
        ) : null}
      </View>

      <View style={styles.valuePanel}>
        <Text style={styles.sectionTitle}>{proValueHeadline(locale)}</Text>
        <Text style={styles.description}>{proValueDescription(locale)}</Text>
      </View>

      <FreeProComparison locale={locale} />

      <View style={styles.featurePanel}>
        <Text style={styles.sectionTitle}>{proValueHeadline(locale)}</Text>
        {proFeatureList(locale).map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={styles.pricing}>
        {subscriptionProducts.map((option) => (
          <Pressable
            accessibilityRole="button"
            key={option.packageIdentifier}
            onPress={() => handleMockPurchase(option)}
            style={({ pressed }) => [styles.priceCard, pressed && styles.pressed]}
          >
            <View>
              <Text style={styles.priceName}>{t(option.cadenceKey)}</Text>
              <Text style={styles.priceNote}>
                {t('subscriptions.noTrial')} - {t('subscriptions.noLifetime')}
              </Text>
            </View>
            <Text style={styles.price}>{option.price}</Text>
          </Pressable>
        ))}
      </View>

      <PrimaryButton
        label={t('subscriptions.monthlyOffer')}
        onPress={() => {
          const defaultOption = subscriptionProducts.find(
            (option) => option.packageIdentifier === defaultSubscriptionPackageIdentifier,
          );

          if (defaultOption) {
            handleMockPurchase(defaultOption);
          }
        }}
      />
      <SecondaryButton label={t('subscriptions.restore')} onPress={handleRestore} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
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
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  valuePanel: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  featurePanel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  featureRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
  featureIcon: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  featureText: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
  },
  limitTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.warning,
  },
  pricing: {
    gap: appTheme.spacing.md,
  },
  priceCard: {
    alignItems: 'flex-start',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    minHeight: 76,
    padding: appTheme.spacing.lg,
    width: '100%',
  },
  pressed: {
    opacity: 0.85,
  },
  priceName: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 24,
  },
  priceNote: {
    color: appTheme.colors.mutedText,
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 20,
    marginTop: appTheme.spacing.xs,
  },
  price: {
    color: appTheme.colors.primaryStrong,
    flexShrink: 1,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
  },
});
