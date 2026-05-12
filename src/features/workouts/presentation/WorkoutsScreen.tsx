import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { appTheme } from '../../../theme/theme';
import { useMockProfile } from '../../profile/application/MockProfileProvider';
import { useProgress } from '../../progress/application/ProgressProvider';
import { RadarChart } from '../../progress/presentation/RadarChart';
import { useRewards } from '../../rewards/application/RewardsProvider';
import { getRecommendedWorkout } from '../application/recommendedWorkout';
import { allWorkouts, getWorkoutTitle } from '../application/workoutSelectors';

type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

function labels(locale: Locale) {
  if (locale === 'fr') {
    return {
      chartHint: 'Voir details',
      chartTitle: 'DailyFit7',
      exercise: 'Exercise',
      exerciseSubtitle: 'Choisir une seance',
      plan: '7-Day Plan',
      planSubtitle: 'Voir la semaine',
      recommended: 'Today Recommend',
      recommendedSubtitle: 'Commencer la seance du jour',
    };
  }

  if (locale === 'ja') {
    return {
      chartHint: 'タップして詳細を見る',
      chartTitle: 'DailyFit7',
      exercise: 'Exercise',
      exerciseSubtitle: '運動を選ぶ',
      plan: '7-Day Plan',
      planSubtitle: '週間プランを見る',
      recommended: 'Today Recommend',
      recommendedSubtitle: '今日のおすすめを始める',
    };
  }

  return {
    chartHint: 'Tap to see details',
    chartTitle: 'DailyFit7',
    exercise: 'Exercise',
    exerciseSubtitle: 'Choose a session',
    plan: '7-Day Plan',
    planSubtitle: 'See weekly plan',
    recommended: 'Today Recommend',
    recommendedSubtitle: "Start today's session",
  };
}

export function WorkoutsScreen() {
  const navigation = useNavigation<RootNavigation>();
  const { height, width } = useWindowDimensions();
  const { locale } = useI18n();
  const copy = labels(locale);
  const { profile } = useMockProfile();
  const { completedWorkoutIds, lastCompletedWorkoutId, overallScore, scores } = useProgress();
  const { awardWelcomeMedal, isBodyCheckDue, isRewardsLoaded, rewards } = useRewards();
  const recommendation = getRecommendedWorkout({
    scores,
    profile,
    completedWorkoutIds,
    lastCompletedWorkoutId,
  });
  const recommendedWorkout = recommendation.workout ?? allWorkouts[0];
  const isCompactHome = height < 760;
  const chartSize = isCompactHome
    ? Math.min(264, Math.max(206, Math.min(width * 0.8, height * 0.3)))
    : Math.min(294, Math.max(224, Math.min(width * 0.84, height * 0.34)));
  const chartCardMinHeight = chartSize + (isCompactHome ? 58 : 64);
  const todayButtonMinHeight = isCompactHome ? 110 : 124;
  const quickButtonMinHeight = isCompactHome ? 104 : 118;

  useEffect(() => {
    if (isRewardsLoaded && !rewards.welcomeMedalAwarded) {
      awardWelcomeMedal();
    }
  }, [awardWelcomeMedal, isRewardsLoaded, rewards.welcomeMedalAwarded]);

  useEffect(() => {
    if (isRewardsLoaded && isBodyCheckDue) {
      navigation.navigate('WeeklyBodyCheck');
    }
  }, [isBodyCheckDue, isRewardsLoaded, navigation]);

  return (
    <AppScreen contentStyle={styles.screenContent} innerStyle={styles.homeInner} topSafeArea={false}>
      <Pressable
        accessibilityLabel={copy.chartHint}
        accessibilityRole="button"
        onPress={() => navigation.navigate('ProgressDetails')}
        style={({ pressed }) => [
          styles.chartCard,
          { minHeight: chartCardMinHeight },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>{copy.chartTitle}</Text>
          <Text style={styles.scoreBadge}>{overallScore} pts</Text>
        </View>
        <View style={[styles.chartBody, { minHeight: chartSize - 8 }]}>
          <RadarChart scores={scores} size={chartSize} compact showVertexLabels />
        </View>
        {!isCompactHome ? <Text style={styles.chartHint}>{copy.chartHint}</Text> : null}
      </Pressable>

      <Pressable
        accessibilityLabel={`${copy.recommended}: ${getWorkoutTitle(recommendedWorkout, locale)}`}
        accessibilityRole="button"
        onPress={() => navigation.navigate('WorkoutDetail', { workoutId: recommendedWorkout.id })}
        style={({ pressed }) => [styles.todayButton, { minHeight: todayButtonMinHeight }, pressed && styles.pressed]}
      >
        <Text style={styles.todayLabel}>{copy.recommended}</Text>
        <Text style={styles.todayWorkout} numberOfLines={2}>
          {getWorkoutTitle(recommendedWorkout, locale)}
        </Text>
        {!isCompactHome ? <Text style={styles.todayMeta}>{copy.recommendedSubtitle} - 3 min</Text> : null}
      </Pressable>

      <View style={styles.quickGrid}>
        <Pressable
          accessibilityLabel={copy.exercise}
          accessibilityRole="button"
          onPress={() => navigation.navigate('CategoryWorkouts', { category: 'all' })}
          style={({ pressed }) => [styles.quickButton, { minHeight: quickButtonMinHeight }, pressed && styles.pressed]}
        >
          <Text style={styles.quickIcon}>+</Text>
          <Text style={styles.quickTitle}>{copy.exercise}</Text>
          <Text style={styles.quickSubtitle}>{copy.exerciseSubtitle}</Text>
        </Pressable>

        <Pressable
          accessibilityLabel={copy.plan}
          accessibilityRole="button"
          onPress={() => navigation.navigate('SevenDayPlan')}
          style={({ pressed }) => [
            styles.quickButton,
            { minHeight: quickButtonMinHeight },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.quickIcon}>7</Text>
          <Text style={styles.quickTitle}>{copy.plan}</Text>
          <Text style={styles.quickSubtitle}>{copy.planSubtitle}</Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: appTheme.spacing.md,
    paddingTop: 0,
    paddingBottom: 6,
  },
  homeInner: {
    gap: appTheme.spacing.sm,
    justifyContent: 'space-between',
  },
  chartCard: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: 1,
    paddingHorizontal: appTheme.spacing.sm,
    paddingTop: 3,
    paddingBottom: 3,
    overflow: 'visible',
  },
  chartHeader: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
    justifyContent: 'space-between',
    minHeight: 26,
  },
  chartTitle: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 23,
  },
  scoreBadge: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '900',
    lineHeight: 22,
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: 2,
  },
  chartBody: {
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  chartHint: {
    color: appTheme.colors.primaryStrong,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 15,
  },
  todayButton: {
    backgroundColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    gap: 2,
    justifyContent: 'center',
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
  },
  todayLabel: {
    color: appTheme.colors.accent,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
  },
  todayWorkout: {
    color: appTheme.colors.surface,
    fontSize: 27,
    fontWeight: '900',
    lineHeight: 34,
  },
  todayMeta: {
    color: appTheme.colors.surface,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
    opacity: 0.92,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: appTheme.spacing.md,
  },
  quickButton: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    flex: 1,
    gap: 2,
    justifyContent: 'center',
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.sm,
  },
  quickIcon: {
    color: appTheme.colors.primaryStrong,
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 35,
  },
  quickTitle: {
    color: appTheme.colors.text,
    fontSize: 23,
    fontWeight: '900',
    lineHeight: 29,
  },
  quickSubtitle: {
    color: appTheme.colors.mutedText,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.86,
  },
});
