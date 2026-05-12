import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockProfile } from '../../profile/application/MockProfileProvider';
import { useProgress } from '../../progress/application/ProgressProvider';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import { allWorkouts, getCategoryLabel, getWorkoutTitle } from '../../workouts/application/workoutSelectors';
import { generateSevenDayPlan } from '../services/generateSevenDayPlan';

type Props = NativeStackScreenProps<RootStackParamList, 'SevenDayPlan'>;

function title(locale: Locale) {
  if (locale === 'fr') return 'Plan personnalisé sur 7 jours';
  if (locale === 'ja') return '7日間の個別プラン';
  return 'Personalized 7-day plan';
}

function subtitle(locale: Locale) {
  if (locale === 'fr') return 'Un programme doux adapté à votre profil.';
  if (locale === 'ja') return 'あなたの設定に合わせたやさしいプランです。';
  return 'A gentle plan matched to your profile.';
}

function unlockTitle(locale: Locale) {
  if (locale === 'fr') return 'Plan 7 jours avec Pro';
  if (locale === 'ja') return 'Proの7-Day Plan';
  return '7-Day Plan with Pro';
}

function unlockBody(locale: Locale) {
  if (locale === 'fr') return 'Débloquez votre plan et les séances douces illimitées.';
  if (locale === 'ja') return '7日間プランと、やさしい運動し放題を利用できます。';
  return 'Unlock your full plan and unlimited gentle workouts.';
}

function unlockButton(locale: Locale) {
  if (locale === 'fr') return 'Débloquer avec Pro';
  if (locale === 'ja') return 'Proで解除';
  return 'Unlock with Pro';
}

function startLabel(locale: Locale) {
  if (locale === 'fr') return 'Commencer';
  if (locale === 'ja') return '開始';
  return 'Start';
}

function backLabel(locale: Locale) {
  if (locale === 'fr') return 'Retour';
  if (locale === 'ja') return '戻る';
  return 'Back';
}

export function SevenDayPlanScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { profile } = useMockProfile();
  const { canUseSevenDayPlan, isPro } = useProAccess();
  const { completedWorkoutIds, scores } = useProgress();
  const plan = generateSevenDayPlan({
    availableWorkouts: allWorkouts,
    completedWorkoutIds,
    locale,
    profile,
    scores,
  });
  const visibleDays = canUseSevenDayPlan ? plan : plan.slice(0, 2);

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{title(locale)}</Text>
        <Text style={styles.subtitle}>{subtitle(locale)}</Text>
      </View>

      {!canUseSevenDayPlan ? (
        <View style={styles.lockedCard}>
          <Text style={styles.lockedTitle}>{unlockTitle(locale)}</Text>
          <Text style={styles.lockedText}>{unlockBody(locale)}</Text>
          <PrimaryButton label={unlockButton(locale)} onPress={() => navigation.navigate('Paywall')} />
        </View>
      ) : null}

      <View style={styles.planList}>
        {visibleDays.map((item) => (
          <View key={`${item.dayNumber}-${item.workout.id}`} style={[styles.dayCard, !canUseSevenDayPlan && styles.dayCardLocked]}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayNumber}>{item.dayLabel}</Text>
              <Text style={styles.duration}>{item.durationLabel}</Text>
            </View>
            <Text style={styles.workoutTitle}>{getWorkoutTitle(item.workout, locale)}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaPill}>{getCategoryLabel(item.category, locale)}</Text>
              <Text style={styles.metaPill}>{item.intensityLabel}</Text>
            </View>
            <Text style={styles.reason}>{item.reason}</Text>
            {canUseSevenDayPlan ? (
              <PrimaryButton
                label={startLabel(locale)}
                onPress={() => navigation.navigate('WorkoutDetail', { workoutId: item.workout.id })}
              />
            ) : null}
          </View>
        ))}
      </View>

      {!isPro ? <PrimaryButton label={unlockButton(locale)} onPress={() => navigation.navigate('Paywall')} /> : null}
      <SecondaryButton label={backLabel(locale)} onPress={() => navigation.goBack()} />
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
  lockedCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  lockedTitle: {
    color: appTheme.colors.primaryStrong,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
  },
  lockedText: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
  },
  planList: {
    gap: appTheme.spacing.md,
  },
  dayCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.md,
  },
  dayCardLocked: {
    opacity: 0.78,
  },
  dayHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
    justifyContent: 'space-between',
  },
  dayNumber: {
    color: appTheme.colors.primaryStrong,
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  duration: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    color: appTheme.colors.primaryStrong,
    fontSize: 15,
    fontWeight: '900',
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: 3,
  },
  workoutTitle: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 27,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: appTheme.spacing.sm,
  },
  metaPill: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    color: appTheme.colors.primaryStrong,
    fontSize: 14,
    fontWeight: '900',
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: 3,
  },
  reason: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
});
