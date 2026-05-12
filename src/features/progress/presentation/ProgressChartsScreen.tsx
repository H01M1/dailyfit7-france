import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import { useProgress } from '../application/ProgressProvider';
import {
  buildMonthlyBuckets,
  buildWeeklyBuckets,
  buildYearlyBuckets,
  getWeeklyAdvice,
  type ChartBucket,
} from '../services/progressCharts';

type Props = NativeStackScreenProps<RootStackParamList, 'ProgressCharts'>;

function copy(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return {
      title: 'Graphiques de progression',
      subtitle: "Consultez vos tendances d'activité hebdomadaires, mensuelles et annuelles.",
      weekly: 'Progression hebdomadaire',
      monthly: 'Progression mensuelle',
      yearly: 'Progression annuelle',
      advice: 'Conseil hebdomadaire',
      points: 'points',
      workouts: 'séances',
      lockedTitle: 'Graphiques de progression avec Pro',
      lockedDescription: 'Débloquez vos tendances hebdomadaires, mensuelles et annuelles.',
      unlock: 'Débloquer Pro',
      empty: 'Pas encore assez de données',
    };
  }

  if (locale === 'ja') {
    return {
      title: '達成度グラフ',
      subtitle: '週間・月間・年間の活動傾向を確認できます。',
      weekly: '週間の進捗',
      monthly: '月間の進捗',
      yearly: '年間の進捗',
      advice: '週間アドバイス',
      points: 'points',
      workouts: '運動',
      lockedTitle: 'Proの達成度グラフ',
      lockedDescription: '週間・月間・年間の活動傾向を確認できます。',
      unlock: 'Proで解除',
      empty: 'まだデータが少ないです',
    };
  }

  return {
    title: 'Progress Charts',
    subtitle: 'See your weekly, monthly, and yearly activity trends.',
    weekly: 'Weekly progress',
    monthly: 'Monthly progress',
    yearly: 'Yearly progress',
    advice: 'Weekly Advice',
    points: 'points',
    workouts: 'workouts',
    lockedTitle: 'Progress Charts with Pro',
    lockedDescription: 'Unlock weekly, monthly, and yearly activity trends.',
    unlock: 'Unlock Pro',
    empty: 'Not enough data yet',
  };
}

export function ProgressChartsScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { isPro } = useProAccess();
  const { scoreHistory, scores } = useProgress();
  const labels = copy(locale);
  const weekly = buildWeeklyBuckets(scoreHistory, locale);
  const monthly = buildMonthlyBuckets(scoreHistory, locale);
  const yearly = buildYearlyBuckets(scoreHistory, locale);
  const advice = getWeeklyAdvice({ history: scoreHistory, locale, scores });

  if (!isPro) {
    return (
      <AppScreen>
        <View style={styles.header}>
          <Text style={styles.title}>{labels.lockedTitle}</Text>
          <Text style={styles.description}>{labels.lockedDescription}</Text>
        </View>
        <PrimaryButton label={labels.unlock} onPress={() => navigation.navigate('Paywall')} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{labels.title}</Text>
        <Text style={styles.description}>{labels.subtitle}</Text>
      </View>

      <ChartSection
        buckets={weekly}
        emptyLabel={labels.empty}
        pointsLabel={labels.points}
        title={labels.weekly}
        workoutsLabel={labels.workouts}
      />

      <View style={styles.adviceCard}>
        <Text style={styles.sectionTitle}>{labels.advice}</Text>
        <Text style={styles.description}>{advice.message}</Text>
      </View>

      <ChartSection
        buckets={monthly}
        emptyLabel={labels.empty}
        pointsLabel={labels.points}
        title={labels.monthly}
        workoutsLabel={labels.workouts}
      />
      <ChartSection
        buckets={yearly}
        emptyLabel={labels.empty}
        pointsLabel={labels.points}
        title={labels.yearly}
        workoutsLabel={labels.workouts}
      />
    </AppScreen>
  );
}

function ChartSection({
  buckets,
  emptyLabel,
  pointsLabel,
  title,
  workoutsLabel,
}: {
  buckets: ChartBucket[];
  emptyLabel: string;
  pointsLabel: string;
  title: string;
  workoutsLabel: string;
}) {
  const maxPoints = Math.max(1, ...buckets.map((bucket) => Math.max(0, bucket.points)));
  const hasData = buckets.some((bucket) => bucket.points !== 0 || bucket.workouts > 0);

  return (
    <View style={styles.chartCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hasData ? (
        <View style={styles.barRow}>
          {buckets.map((bucket) => {
            const heightPercent = Math.max(8, (Math.max(0, bucket.points) / maxPoints) * 100);

            return (
              <View key={bucket.label} style={styles.barItem}>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { height: `${heightPercent}%` }]} />
                </View>
                <Text numberOfLines={1} style={styles.barLabel}>
                  {bucket.label}
                </Text>
                <Text style={styles.barValue}>{bucket.points}</Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.description}>{emptyLabel}</Text>
      )}
      <Text style={styles.chartNote}>
        {buckets.reduce((sum, bucket) => sum + bucket.points, 0)} {pointsLabel} /{' '}
        {buckets.reduce((sum, bucket) => sum + bucket.workouts, 0)} {workoutsLabel}
      </Text>
    </View>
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
  chartCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  adviceCard: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  barRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: appTheme.spacing.xs,
    minHeight: 156,
  },
  barItem: {
    alignItems: 'center',
    flex: 1,
    gap: appTheme.spacing.xs,
  },
  barTrack: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.sm,
    height: 104,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    width: '100%',
  },
  barFill: {
    backgroundColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.sm,
    width: '100%',
  },
  barLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 11,
    fontWeight: '800',
    maxWidth: 48,
    textAlign: 'center',
  },
  barValue: {
    color: appTheme.colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  chartNote: {
    color: appTheme.colors.primaryStrong,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
});
