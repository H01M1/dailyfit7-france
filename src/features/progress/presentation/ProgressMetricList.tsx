import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '../../../i18n/I18nProvider';
import { appTheme } from '../../../theme/theme';
import type { UserCategoryScores } from '../domain/progress';
import { progressMetrics } from '../domain/progress';

type ProgressMetricListProps = {
  scores: UserCategoryScores;
};

export function ProgressMetricList({ scores }: ProgressMetricListProps) {
  const { locale } = useI18n();

  return (
    <View style={styles.list}>
      {progressMetrics.map((metric) => (
        <View key={metric.key} style={styles.row}>
          <View style={styles.labelBlock}>
            <Text style={styles.label}>{locale === 'fr' ? metric.labelFr : metric.labelEn}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${Math.min(100, Math.max(0, scores[metric.key]))}%` }]} />
            </View>
          </View>
          <Text style={styles.value}>{scores[metric.key]} pts</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: appTheme.spacing.md,
  },
  row: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: appTheme.spacing.md,
    justifyContent: 'space-between',
    padding: appTheme.spacing.md,
  },
  labelBlock: {
    flex: 1,
    gap: appTheme.spacing.sm,
  },
  label: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  barTrack: {
    backgroundColor: appTheme.colors.primaryLight,
    borderRadius: appTheme.radius.sm,
    height: 10,
    overflow: 'hidden',
  },
  barFill: {
    backgroundColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.sm,
    height: '100%',
  },
  value: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '800',
    minWidth: 72,
    textAlign: 'right',
  },
});
