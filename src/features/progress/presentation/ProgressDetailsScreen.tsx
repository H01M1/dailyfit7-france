import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useProgress } from '../application/ProgressProvider';
import { progressMetrics, type ProgressMetricKey } from '../domain/progress';

type Props = NativeStackScreenProps<RootStackParamList, 'ProgressDetails'>;

const metricCopy: Record<ProgressMetricKey, Record<Locale, { description: string; label: string }>> = {
  balance: {
    en: { description: 'Stability and steady movement.', label: 'Balance' },
    fr: { description: 'Stabilité et mouvements contrôlés.', label: 'Equilibre' },
    ja: { description: '安定して動く力です。', label: 'Balance' },
  },
  breathing: {
    en: { description: 'Calm breathing and relaxation.', label: 'Breathing' },
    fr: { description: 'Respiration calme et détente.', label: 'Respiration' },
    ja: { description: 'ゆっくり呼吸して整えます。', label: 'Breathing' },
  },
  cardio: {
    en: { description: 'Light movement without impact.', label: 'Cardio' },
    fr: { description: 'Mouvements légers, sans impact.', label: 'Cardio' },
    ja: { description: '負担の少ない軽い運動です。', label: 'Cardio' },
  },
  core: {
    en: { description: 'Gentle trunk support.', label: 'Core' },
    fr: { description: 'Soutien doux du centre du corps.', label: 'Centre' },
    ja: { description: '体の中心をやさしく支えます。', label: 'Core' },
  },
  flexibility: {
    en: { description: 'Gentle range of motion.', label: 'Flexibility' },
    fr: { description: 'Souplesse et amplitude douce.', label: 'Souplesse' },
    ja: { description: '無理なく体を伸ばします。', label: 'Flexibility' },
  },
  legs: {
    en: { description: 'Gentle leg strength.', label: 'Legs' },
    fr: { description: 'Force douce des jambes.', label: 'Jambes' },
    ja: { description: '脚をやさしく支えます。', label: 'Legs' },
  },
  posture: {
    en: { description: 'Back length and shoulder comfort.', label: 'Posture' },
    fr: { description: 'Dos allongé et épaules relâchées.', label: 'Posture' },
    ja: { description: '背中と肩を楽に整えます。', label: 'Posture' },
  },
};

function screenCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      back: 'Retour',
      subtitle: 'Vos 7 repères DailyFit7.',
      title: 'Détails des catégories',
    };
  }

  if (locale === 'ja') {
    return {
      back: '戻る',
      subtitle: 'DailyFit7の7カテゴリです。',
      title: 'カテゴリ詳細',
    };
  }

  return {
    back: 'Back',
    subtitle: 'Your 7 DailyFit7 areas.',
    title: 'Category details',
  };
}

export function ProgressDetailsScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const copy = screenCopy(locale);
  const { scores } = useProgress();

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>
      </View>

      <View style={styles.list}>
        {progressMetrics.map((metric, index) => {
          const item = metricCopy[metric.key][locale];

          return (
            <View key={metric.key} style={styles.metricCard}>
              <View style={styles.metricTopRow}>
                <Text style={styles.metricIndex}>{index + 1}</Text>
                <Text style={styles.metricLabel}>{item.label}</Text>
                <Text style={styles.metricScore}>{scores[metric.key]} pts</Text>
              </View>
              <Text style={styles.metricDescription}>{item.description}</Text>
            </View>
          );
        })}
      </View>

      <SecondaryButton label={copy.back} onPress={() => navigation.goBack()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.lg,
  },
  title: {
    color: appTheme.colors.text,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
  },
  subtitle: {
    color: appTheme.colors.mutedText,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
  },
  list: {
    gap: appTheme.spacing.sm,
  },
  metricCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
  },
  metricTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
  metricIndex: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.sm,
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '900',
    height: 30,
    lineHeight: 30,
    textAlign: 'center',
    width: 30,
  },
  metricLabel: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 27,
  },
  metricScore: {
    color: appTheme.colors.primaryStrong,
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 25,
  },
  metricDescription: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
});
