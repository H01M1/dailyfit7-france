import { StyleSheet, Text, View } from 'react-native';

import type { Locale } from '../../../i18n/translations';
import { appTheme } from '../../../theme/theme';

type ComparisonCopy = {
  freeTitle: string;
  proTitle: string;
  freeIncluded: string[];
  freeLocked: string[];
  proIncluded: string[];
  valueTitle: string;
  valueRows: Array<{
    label: string;
    free: number;
    pro: number;
  }>;
};

function getComparisonCopy(locale: Locale): ComparisonCopy {
  if (locale === 'fr') {
    return {
      freeTitle: 'Gratuit',
      proTitle: 'Pro',
      freeIncluded: [
        '1 séance douce par jour',
        'Progression de base',
        'BGM de base',
        'Profil, Réglages et Retour',
      ],
      freeLocked: [
        'Séances illimitées',
        'Plan sur 7 jours',
        '5 pistes BGM calmes',
        'Graphiques hebdomadaires, mensuels et annuels',
        'Conseil hebdomadaire',
      ],
      proIncluded: [
        'Séances douces illimitées',
        'Votre plan sur 7 jours',
        '5 pistes BGM calmes',
        'Graphiques hebdomadaires, mensuels et annuels',
        'Conseil hebdomadaire',
      ],
      valueTitle: 'Ce que Pro ajoute',
      valueRows: [
        { label: 'Séances', free: 35, pro: 100 },
        { label: 'Plan', free: 15, pro: 90 },
        { label: 'BGM', free: 25, pro: 82 },
        { label: 'Graphiques', free: 10, pro: 88 },
      ],
    };
  }

  if (locale === 'ja') {
    return {
      freeTitle: '無料',
      proTitle: 'Pro',
      freeIncluded: [
        '1日1回のやさしい運動',
        '基本の進捗',
        '基本BGM',
        'プロフィール、設定、フィードバック',
      ],
      freeLocked: [
        '運動し放題',
        '7-Day Plan',
        '落ち着いたBGM 5曲',
        '週間・月間・年間グラフ',
        '週間アドバイス',
      ],
      proIncluded: [
        'やさしい運動し放題',
        'あなたの7-Day Plan',
        '落ち着いたBGM 5曲',
        '週間・月間・年間グラフ',
        '週間アドバイス',
      ],
      valueTitle: 'Proで使えること',
      valueRows: [
        { label: '運動', free: 35, pro: 100 },
        { label: 'プラン', free: 15, pro: 90 },
        { label: 'BGM', free: 25, pro: 82 },
        { label: 'グラフ', free: 10, pro: 88 },
      ],
    };
  }

  return {
    freeTitle: 'Free',
    proTitle: 'Pro',
    freeIncluded: [
      '1 gentle workout per day',
      'Basic progress',
      'Basic background music',
      'Profile, Settings, and Feedback',
    ],
    freeLocked: [
      'Unlimited gentle workouts',
      'Your 7-Day Plan',
      '5 calm background tracks',
      'Weekly, monthly, and yearly Progress Charts',
      'Weekly Advice',
    ],
    proIncluded: [
      'Unlimited gentle workouts',
      'Your 7-Day Plan',
      '5 calm background tracks',
      'Weekly, monthly, and yearly Progress Charts',
      'Weekly Advice',
    ],
    valueTitle: 'What Pro adds',
    valueRows: [
      { label: 'Sessions', free: 35, pro: 100 },
      { label: 'Plan', free: 15, pro: 90 },
      { label: 'BGM', free: 25, pro: 82 },
      { label: 'Charts', free: 10, pro: 88 },
    ],
  };
}

export function getCompareFreeProLabel(locale: Locale) {
  if (locale === 'fr') return 'Comparer Gratuit et Pro';
  if (locale === 'ja') return '無料とProを比較';
  return 'Compare Free and Pro';
}

export function FreeProComparison({ locale }: { locale: Locale }) {
  const copy = getComparisonCopy(locale);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>{getCompareFreeProLabel(locale)}</Text>
      <View style={styles.planCards}>
        <View style={styles.freeCard}>
          <Text style={styles.planTitle}>{copy.freeTitle}</Text>
          {copy.freeIncluded.map((item) => (
            <FeatureRow icon="✓" key={item} label={item} />
          ))}
          {copy.freeLocked.map((item) => (
            <FeatureRow icon="•" key={item} label={item} muted />
          ))}
        </View>
        <View style={styles.proCard}>
          <Text style={styles.planTitle}>{copy.proTitle}</Text>
          {copy.proIncluded.map((item) => (
            <FeatureRow icon="✓" key={item} label={item} strong />
          ))}
        </View>
      </View>
      <View style={styles.valueCard}>
        <Text style={styles.valueTitle}>{copy.valueTitle}</Text>
        {copy.valueRows.map((row) => (
          <View key={row.label} style={styles.valueRow}>
            <Text style={styles.valueLabel}>{row.label}</Text>
            <View style={styles.barColumn}>
              <ValueBar label={copy.freeTitle} value={row.free} />
              <ValueBar label={copy.proTitle} value={row.pro} highlight />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function FeatureRow({
  icon,
  label,
  muted,
  strong,
}: {
  icon: string;
  label: string;
  muted?: boolean;
  strong?: boolean;
}) {
  return (
    <View style={styles.featureRow}>
      <Text style={[styles.featureIcon, muted && styles.mutedText]}>{icon}</Text>
      <Text style={[styles.featureText, muted && styles.mutedText, strong && styles.strongText]}>
        {label}
      </Text>
    </View>
  );
}

function ValueBar({ highlight, label, value }: { highlight?: boolean; label: string; value: number }) {
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            highlight ? styles.barFillHighlight : styles.barFillFree,
            { width: `${value}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: appTheme.spacing.md,
  },
  heading: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  planCards: {
    gap: appTheme.spacing.md,
  },
  freeCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  proCard: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  planTitle: {
    color: appTheme.colors.text,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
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
    lineHeight: 26,
    width: 24,
  },
  featureText: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 26,
  },
  mutedText: {
    color: appTheme.colors.mutedText,
  },
  strongText: {
    fontWeight: '900',
  },
  valueCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  valueTitle: {
    color: appTheme.colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  valueRow: {
    gap: appTheme.spacing.sm,
  },
  valueLabel: {
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  barColumn: {
    gap: appTheme.spacing.xs,
  },
  barRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
  barLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 13,
    fontWeight: '800',
    width: 62,
  },
  barTrack: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: 999,
    flex: 1,
    height: 12,
    overflow: 'hidden',
  },
  barFill: {
    borderRadius: 999,
    height: '100%',
  },
  barFillFree: {
    backgroundColor: appTheme.colors.border,
  },
  barFillHighlight: {
    backgroundColor: appTheme.colors.accent,
  },
});
