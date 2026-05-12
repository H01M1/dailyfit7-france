import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { ENABLE_CAMERA_BONUS } from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockAuth } from '../../auth/application/MockAuthProvider';
import { useProgress, type WorkoutCompletionScoreResult } from '../../progress/application/ProgressProvider';
import { getMetricLabel } from '../../progress/application/progressScoring';
import { useRewards } from '../../rewards/application/RewardsProvider';
import { useMockSubscription } from '../../subscriptions/application/MockSubscriptionProvider';
import { useCameraBonus } from '../application/CameraBonusProvider';
import { useVoiceGuidance } from '../application/VoiceGuidanceProvider';
import { getWorkoutById, getWorkoutTitle } from '../application/workoutSelectors';
import {
  isVoiceGuidanceAvailable,
  speakWorkoutComplete,
  stopVoiceGuidance,
} from '../services/voiceGuidance';
import { stopBgm } from '../services/bgmService';
import { syncWorkoutCompletionToSupabase } from '../infrastructure/supabaseWorkoutSyncService';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutCompletion'>;

export function WorkoutCompletionScreen({ navigation, route }: Props) {
  const { locale, t } = useI18n();
  const { completedWorkoutDateKeys, markWorkoutCompletedToday } = useMockSubscription();
  const { user } = useMockAuth();
  const { clearWorkoutCameraBonus, getWorkoutCameraBonus } = useCameraBonus();
  const { isVoiceGuidanceEnabled } = useVoiceGuidance();
  const { recordWorkoutCompletion } = useProgress();
  const { recordWorkoutPoints } = useRewards();
  const workout = getWorkoutById(route.params.workoutId);
  const hasRecordedCompletion = useRef(false);
  const [scoreResult, setScoreResult] = useState<WorkoutCompletionScoreResult | null>(null);

  useEffect(() => {
    if (hasRecordedCompletion.current) {
      return;
    }

    hasRecordedCompletion.current = true;
    markWorkoutCompletedToday();
    if (workout) {
      const cameraBonus = ENABLE_CAMERA_BONUS ? getWorkoutCameraBonus(workout.id) : 0;
      const completedAt = new Date().toISOString();
      const nextScoreResult = recordWorkoutCompletion(workout, completedWorkoutDateKeys, cameraBonus);
      recordWorkoutPoints(nextScoreResult.totalPointsAdded);
      setScoreResult(nextScoreResult);

      void syncWorkoutCompletionToSupabase({
        completedAt,
        durationSeconds: workout.durationMinutes * 60,
        metricKey: nextScoreResult.metricKey,
        points: nextScoreResult.totalPointsAdded,
        scores: nextScoreResult.scores,
        userId: user?.id,
        workout,
      }).catch((error) => {
        console.log(`[WorkoutSync] completion sync skipped: ${error instanceof Error ? error.message : 'unknown error'}`);
      });

      if (ENABLE_CAMERA_BONUS) {
        clearWorkoutCameraBonus(workout.id);
      }
    }
  }, [
    clearWorkoutCameraBonus,
    completedWorkoutDateKeys,
    getWorkoutCameraBonus,
    markWorkoutCompletedToday,
    recordWorkoutPoints,
    recordWorkoutCompletion,
    user?.id,
    workout,
  ]);

  useEffect(() => {
    stopBgm();

    if (isVoiceGuidanceEnabled && isVoiceGuidanceAvailable()) {
      speakWorkoutComplete({ locale });
    }

    return () => stopVoiceGuidance();
  }, [isVoiceGuidanceEnabled, locale]);

  const isFrench = locale === 'fr';
  const title = locale === 'fr' ? 'Séance terminée' : locale === 'ja' ? '運動完了' : 'Session complete';
  const sessionPointsLabel =
    locale === 'fr' ? 'Points séance' : locale === 'ja' ? '通常ポイント' : 'Session points';
  const cameraBonusLabel =
    locale === 'fr' ? 'Bonus caméra' : locale === 'ja' ? 'カメラボーナス' : 'Camera bonus';

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={styles.panel}>
        <Text style={styles.title}>{title}</Text>
        {workout ? <Text style={styles.workoutName}>{getWorkoutTitle(workout, locale)}</Text> : null}
        {scoreResult ? (
          <View style={styles.scoreBox}>
            <Text style={styles.points}>+{scoreResult.totalPointsAdded} points</Text>
            <Text style={styles.scoreLine}>
              {sessionPointsLabel}: +{scoreResult.pointsAdded}
            </Text>
            {ENABLE_CAMERA_BONUS && scoreResult.cameraBonusAdded > 0 ? (
              <Text style={styles.scoreLine}>
                {cameraBonusLabel}: +{scoreResult.cameraBonusAdded}
              </Text>
            ) : null}
            <Text style={styles.category}>{getMetricLabel(scoreResult.metricKey, locale)}</Text>
          </View>
        ) : null}
        <Text style={styles.description}>
          {isFrench
            ? 'Votre équilibre DailyFit7 a été mis à jour.'
            : 'Your DailyFit7 balance has been updated.'}
        </Text>
      </View>
      <PrimaryButton label={t('workouts.backToList')} onPress={() => navigation.navigate('MainTabs')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
  },
  panel: {
    alignItems: 'center',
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
    textAlign: 'center',
  },
  workoutName: {
    color: appTheme.colors.primaryStrong,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
    textAlign: 'center',
  },
  scoreBox: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
    width: '100%',
  },
  points: {
    color: appTheme.colors.primaryStrong,
    fontSize: 36,
    fontWeight: '900',
    lineHeight: 42,
  },
  scoreLine: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  category: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
});
