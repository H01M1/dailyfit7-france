import { StyleSheet, Text, View } from 'react-native';

import type { Locale } from '../../../i18n/translations';
import { appTheme } from '../../../theme/theme';
import { calculateBmi, getBmiCategoryLabel } from '../application/personalizedGuidance';

type BmiOverviewCardProps = {
  heightCm: number | null;
  locale: Locale;
  weightKg: number | null;
};

function getBmiMarkerPercent(bmi: number) {
  const min = 15;
  const max = 40;
  const percent = ((bmi - min) / (max - min)) * 100;

  return Math.max(0, Math.min(100, percent));
}

export function BmiOverviewCard({ heightCm, locale, weightKg }: BmiOverviewCardProps) {
  const isFrench = locale === 'fr';
  const isJapanese = locale === 'ja';
  const bmi = calculateBmi({ heightCm, weightKg });
  const markerPercent = bmi ? getBmiMarkerPercent(bmi.value) : null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {isFrench ? 'IMC estimé' : isJapanese ? 'BMI目安' : 'Estimated BMI'}
      </Text>
      {bmi ? (
        <>
          <Text style={styles.value}>
            {isFrench ? 'IMC' : 'BMI'}: {bmi.value.toFixed(1)}
          </Text>
          <Text style={styles.category}>
            {isFrench ? 'Catégorie' : isJapanese ? 'カテゴリ' : 'Category'}: {getBmiCategoryLabel(bmi.category, locale)}
          </Text>
        </>
      ) : (
        <Text style={styles.prompt}>
          {isFrench
            ? 'Ajoutez votre taille et votre poids pour voir votre IMC estimé.'
            : isJapanese
              ? '身長と体重を追加するとBMI目安を確認できます。'
            : 'Add your height and weight to see your estimated BMI.'}
        </Text>
      )}
      <View style={styles.chart}>
        <View style={styles.bar}>
          <View style={[styles.segment, styles.segmentUnder]} />
          <View style={[styles.segment, styles.segmentHealthy]} />
          <View style={[styles.segment, styles.segmentOver]} />
          <View style={[styles.segment, styles.segmentHigh]} />
          {markerPercent !== null ? (
            <View
              accessibilityLabel={
                locale === 'fr'
                  ? `Repère IMC ${bmi?.value.toFixed(1)}`
                  : locale === 'ja'
                    ? `BMI目印 ${bmi?.value.toFixed(1)}`
                  : `BMI marker ${bmi?.value.toFixed(1)}`
              }
              style={[styles.marker, { left: `${markerPercent}%` }]}
            />
          ) : null}
        </View>
        <View style={styles.rangeRow}>
          <Text style={styles.rangeLabel}>{'<18.5'}</Text>
          <Text style={styles.rangeLabel}>18.5-24.9</Text>
          <Text style={styles.rangeLabel}>25-29.9</Text>
          <Text style={styles.rangeLabel}>30+</Text>
        </View>
      </View>
      <Text style={styles.disclaimer}>
        {isFrench
          ? 'Repère général, pas un avis médical.'
          : isJapanese
            ? '一般的な目安です。医療上の助言ではありません。'
            : 'General guide, not medical advice.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  title: {
    color: appTheme.colors.text,
    fontSize: 25,
    fontWeight: '900',
    lineHeight: 32,
  },
  value: {
    color: appTheme.colors.primaryStrong,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
  },
  category: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  prompt: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  chart: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.md,
  },
  bar: {
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    height: 40,
    overflow: 'visible',
    position: 'relative',
  },
  segment: {
    minWidth: 1,
  },
  segmentUnder: {
    backgroundColor: appTheme.colors.primaryLight,
    borderBottomLeftRadius: appTheme.radius.md,
    borderTopLeftRadius: appTheme.radius.md,
    flex: 14,
  },
  segmentHealthy: {
    backgroundColor: appTheme.colors.accent,
    flex: 26,
  },
  segmentOver: {
    backgroundColor: appTheme.colors.primaryLight,
    flex: 20,
  },
  segmentHigh: {
    backgroundColor: appTheme.colors.surface,
    borderBottomRightRadius: appTheme.radius.md,
    borderTopRightRadius: appTheme.radius.md,
    flex: 40,
  },
  marker: {
    backgroundColor: appTheme.colors.primaryStrong,
    borderColor: appTheme.colors.surface,
    borderRadius: 8,
    borderWidth: 2,
    height: 50,
    marginLeft: -6,
    position: 'absolute',
    top: -6,
    width: 12,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: appTheme.spacing.xs,
    justifyContent: 'space-between',
  },
  rangeLabel: {
    color: appTheme.colors.mutedText,
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
    textAlign: 'center',
  },
  disclaimer: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 23,
  },
});
