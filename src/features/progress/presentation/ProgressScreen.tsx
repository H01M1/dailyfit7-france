import { Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PlaceholderPanel } from '../../../shared/ui/PlaceholderPanel';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockProfile } from '../../profile/application/MockProfileProvider';
import { useProgress } from '../application/ProgressProvider';
import { getProgressInsights } from '../services/progressInsights';
import { ProgressMetricList } from './ProgressMetricList';
import { RadarChart } from './RadarChart';

function shareMessage(locale: Locale, overallScore: number) {
  if (locale === 'fr') {
    return ["J'ai terminé ma séance DailyFit7 aujourd'hui", `Points globaux : ${overallScore}`].join('\n');
  }

  if (locale === 'ja') {
    return ['今日のDailyFit7を完了しました', `総合ポイント：${overallScore}`].join('\n');
  }

  return ['I completed my DailyFit7 session today', `Overall points: ${overallScore}`].join('\n');
}

export function ProgressScreen() {
  const { locale, t } = useI18n();
  const { profile } = useMockProfile();
  const { completedWorkoutIds, overallScore, scoreHistory, scores, trend } = useProgress();
  const { width } = useWindowDimensions();
  const chartSize = Math.min(360, Math.max(276, width * 0.84));
  const insights = getProgressInsights({
    completedWorkoutIds,
    history: scoreHistory,
    locale,
    overallScore,
    profile,
    scores,
  });
  const hasAnyScore = overallScore > 0;

  async function shareProgress() {
    await Share.share({ message: shareMessage(locale, overallScore) });
  }

  return (
    <AppScreen>
      <PlaceholderPanel title={t('progress.title')} description={t('progress.description')} />
      <View style={styles.scorePanel}>
        <Text style={styles.title}>{t('progress.overallScore')}</Text>
        <Text style={styles.overallScore}>{overallScore}</Text>
        <Text style={styles.description}>{t('progress.radarTitle')}</Text>
      </View>
      <View style={styles.chartPanel}>
        <RadarChart scores={scores} size={chartSize} />
        {!hasAnyScore ? <Text style={styles.emptyText}>{insights.emptyStateMessage}</Text> : null}
      </View>
      <View style={styles.panel}>
        <Text style={styles.title}>{t('progress.trendGentle')}</Text>
        <Text style={styles.description}>
          {t('progress.trendToday')}: {trend.todayChange >= 0 ? '+' : ''}
          {trend.todayChange} | {t('progress.trendYesterday')}: {trend.yesterdayChange >= 0 ? '+' : ''}
          {trend.yesterdayChange}
        </Text>
      </View>
      <ProgressMetricList scores={scores} />
      <View style={styles.sharePanel}>
        <Text style={styles.title}>{t('progress.shareTitle')}</Text>
        <Text style={styles.description}>{t('progress.shareDescription')}</Text>
        <PrimaryButton label={t('progress.shareAction')} onPress={() => void shareProgress()} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  scorePanel: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  sharePanel: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  chartPanel: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: appTheme.spacing.md,
  },
  title: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  overallScore: {
    color: appTheme.colors.primaryStrong,
    fontSize: 56,
    fontWeight: '800',
    lineHeight: 64,
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
  },
  emptyText: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
    textAlign: 'center',
  },
});
