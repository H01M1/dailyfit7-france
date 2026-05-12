import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useProAccess } from '../application/useProAccess';

type Props = NativeStackScreenProps<RootStackParamList, 'ProHub'>;

type HubCardId = 'unlimited' | 'plan' | 'bgm' | 'charts';

type HubCard = {
  description: Record<Locale, string>;
  icon: string;
  id: HubCardId;
  title: Record<Locale, string>;
};

const proCards: HubCard[] = [
  {
    description: {
      fr: 'Faites plus d’une séance douce par jour.',
      en: 'Exercise more than once per day.',
      ja: '1日に2回以上、やさしく運動できます。',
    },
    icon: '∞',
    id: 'unlimited',
    title: { fr: 'Séances illimitées', en: 'Unlimited workouts', ja: '運動し放題' },
  },
  {
    description: {
      fr: 'Votre programme doux de la semaine.',
      en: 'Your gentle weekly plan.',
      ja: '1週間のやさしいプランです。',
    },
    icon: '7',
    id: 'plan',
    title: { fr: 'Plan sur 7 jours', en: '7-Day Plan', ja: '7-Day Plan' },
  },
  {
    description: {
      fr: '5 pistes calmes en fond sonore.',
      en: '5 gentle background tracks.',
      ja: '落ち着いたBGMを5曲使えます。',
    },
    icon: '♪',
    id: 'bgm',
    title: { fr: 'BGM calme', en: 'Calm BGM', ja: 'Calm BGM' },
  },
  {
    description: {
      fr: 'Consultez vos tendances et un conseil hebdomadaire.',
      en: 'See what you focused on this week and what to try next.',
      ja: '今週の傾向と次に試すことを確認できます。',
    },
    icon: '▥',
    id: 'charts',
    title: { fr: 'Graphiques de progression', en: 'Progress Charts', ja: '達成度グラフ' },
  },
];

function copy(locale: Locale, isPro: boolean) {
  return {
    available:
      locale === 'fr' ? 'Disponible avec Pro' : locale === 'ja' ? 'Proで利用できます' : 'Available with Pro',
    open: locale === 'fr' ? 'Ouvrir' : locale === 'ja' ? '開く' : 'Open',
    proRequired: locale === 'fr' ? 'Pro requis' : locale === 'ja' ? 'Proが必要です' : 'Pro required',
    status: isPro
      ? locale === 'fr'
        ? 'Vous êtes Pro.'
        : locale === 'ja'
          ? 'Proを利用中です。'
          : 'You are Pro.'
      : locale === 'fr'
        ? 'Passez à Pro pour débloquer ces fonctions.'
        : locale === 'ja'
          ? 'Proでこれらの機能を使えます。'
          : 'Upgrade to Pro to unlock these features.',
    subtitle:
      locale === 'fr'
        ? 'Les fonctions Pro actuelles, simplement.'
        : locale === 'ja'
          ? '現在のPro機能をまとめて確認できます。'
          : 'A simple overview of current Pro features.',
    unlock: locale === 'fr' ? 'Débloquer avec Pro' : locale === 'ja' ? 'Proで解除' : 'Unlock with Pro',
  };
}

export function ProHubScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { canUseFullBgmLibrary, canUseProgressCharts, canUseSevenDayPlan, isPro } = useProAccess();
  const labels = copy(locale, isPro);

  const isCardEnabled = (card: HubCard) => {
    if (card.id === 'plan') return canUseSevenDayPlan;
    if (card.id === 'bgm') return canUseFullBgmLibrary;
    if (card.id === 'charts') return canUseProgressCharts;
    return isPro;
  };

  const handleCardPress = (card: HubCard) => {
    if (!isCardEnabled(card)) {
      navigation.navigate('Paywall');
      return;
    }

    if (card.id === 'plan') {
      navigation.navigate('SevenDayPlan');
      return;
    }

    if (card.id === 'charts') {
      navigation.navigate('ProgressCharts');
      return;
    }

    if (card.id === 'bgm') {
      navigation.navigate('MainTabs', { screen: 'Settings' });
      return;
    }

    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>DailyFit7 Pro</Text>
        <Text style={styles.description}>{labels.subtitle}</Text>
        <View style={[styles.statusBadge, isPro && styles.statusBadgeActive]}>
          <Text style={[styles.statusText, isPro && styles.statusTextActive]}>{labels.status}</Text>
        </View>
      </View>

      <View style={styles.cardList}>
        {proCards.map((card) => {
          const enabled = isCardEnabled(card);

          return (
            <Pressable
              accessibilityRole="button"
              key={card.id}
              onPress={() => handleCardPress(card)}
              style={({ pressed }) => [
                styles.featureCard,
                !enabled && styles.featureCardLocked,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cardTopRow}>
                <View style={[styles.iconBadge, enabled && styles.iconBadgeActive]}>
                  <Text style={[styles.iconText, enabled && styles.iconTextActive]}>{card.icon}</Text>
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.featureTitle}>{card.title[locale]}</Text>
                  <Text style={styles.featureDescription}>{card.description[locale]}</Text>
                </View>
              </View>
              <Text style={[styles.featureStatus, enabled && styles.featureStatusActive]}>
                {enabled ? labels.available : labels.proRequired}
              </Text>
              {card.id === 'plan' || card.id === 'charts' ? (
                <PrimaryButton
                  label={enabled ? labels.open : labels.unlock}
                  onPress={() => handleCardPress(card)}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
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
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.sm,
  },
  statusBadgeActive: {
    backgroundColor: appTheme.colors.primaryStrong,
    borderColor: appTheme.colors.primaryStrong,
  },
  statusText: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 22,
  },
  statusTextActive: {
    color: appTheme.colors.surface,
  },
  cardList: {
    gap: appTheme.spacing.md,
  },
  featureCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  featureCardLocked: {
    borderColor: appTheme.colors.border,
  },
  cardTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  iconBadge: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.md,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  iconBadgeActive: {
    backgroundColor: appTheme.colors.accentLight,
  },
  iconText: {
    color: appTheme.colors.mutedText,
    fontSize: 28,
    fontWeight: '900',
  },
  iconTextActive: {
    color: appTheme.colors.primaryStrong,
  },
  cardText: {
    flex: 1,
    gap: appTheme.spacing.xs,
  },
  featureTitle: {
    color: appTheme.colors.text,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
  },
  featureDescription: {
    color: appTheme.colors.mutedText,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  featureStatus: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 22,
  },
  featureStatusActive: {
    color: appTheme.colors.primaryStrong,
  },
  pressed: {
    opacity: 0.86,
  },
});
