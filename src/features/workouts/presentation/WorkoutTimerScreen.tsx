import { useEffect, useMemo, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { getCategoryIllustrationMeta } from '../../../assets/illustrations/illustrationMap';
import {
  ENABLE_CAMERA_BONUS,
  TEMP_AWARD_POINTS_ON_WORKOUT_EXIT_FOR_SCREENSHOTS,
} from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { appTheme } from '../../../theme/theme';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import {
  MAX_CAMERA_BONUS_PER_WORKOUT,
  useCameraBonus,
} from '../application/CameraBonusProvider';
import { useVoiceGuidance } from '../application/VoiceGuidanceProvider';
import {
  getExerciseIllustrationAlt,
  getExerciseInstruction,
  getExerciseName,
  getWorkoutById,
  getWorkoutSafetyNote,
  getWorkoutTitle,
} from '../application/workoutSelectors';
import type { WorkoutTimerStep } from '../domain/workout';
import {
  isVoiceGuidanceAvailable,
  speakExerciseStart,
  speakRestStart,
  speakWorkoutStart,
  stopVoiceGuidance,
} from '../services/voiceGuidance';
import { isBgmAvailable, playBgm, preloadBgm, setBgmVolume, stopBgm } from '../services/bgmService';
import { ExerciseIllustration } from './ExerciseIllustration';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutTimer'>;

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function createTimerSteps(workoutId: string): WorkoutTimerStep[] {
  const workout = getWorkoutById(workoutId);

  if (!workout) {
    return [];
  }

  return workout.exercises.flatMap((exercise) => [
    {
      type: 'exercise' as const,
      exercise,
      durationSeconds: exercise.durationSeconds,
    },
    {
      type: 'rest' as const,
      afterExercise: exercise,
      durationSeconds: exercise.restSeconds,
    },
  ]);
}

function getNextMovementLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Prochain mouvement';
  if (locale === 'ja') return '次の動き';
  return 'Next movement';
}

function getRestDescription(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Respirez calmement avant de terminer.';
  if (locale === 'ja') return '終わる前に、ゆっくり呼吸しましょう。';
  return 'Breathe calmly before finishing.';
}

function getRestIllustrationLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Guide visuel de repos';
  if (locale === 'ja') return '休憩のガイド';
  return 'Rest visual guide';
}

function getVoiceCaption(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Voix';
  if (locale === 'ja') return '音声';
  return 'Voice';
}

function getMusicCaption(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Musique';
  if (locale === 'ja') return 'BGM';
  return 'Music';
}

function getCameraCaption(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Caméra';
  if (locale === 'ja') return 'カメラ';
  return 'Camera';
}

function getPauseCaption(paused: boolean, locale: 'fr' | 'en' | 'ja') {
  if (paused) {
    if (locale === 'fr') return 'Reprendre';
    if (locale === 'ja') return '再開';
    return 'Resume';
  }

  if (locale === 'fr') return 'Pause';
  if (locale === 'ja') return '停止';
  return 'Pause';
}

function getExitCaption(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Quitter';
  if (locale === 'ja') return '終了';
  return 'Exit';
}

function getVoiceAccessibilityLabel(enabled: boolean, locale: 'fr' | 'en' | 'ja') {
  if (enabled) {
    if (locale === 'fr') return 'Désactiver le guidage vocal';
    if (locale === 'ja') return '音声ガイドをオフにする';
    return 'Turn voice guidance off';
  }

  if (locale === 'fr') return 'Activer le guidage vocal';
  if (locale === 'ja') return '音声ガイドをオンにする';
  return 'Turn voice guidance on';
}

function getBgmAccessibilityLabel(enabled: boolean, locale: 'fr' | 'en' | 'ja') {
  if (enabled) {
    if (locale === 'fr') return 'Désactiver la musique de fond';
    if (locale === 'ja') return 'BGMをオフにする';
    return 'Turn background music off';
  }

  if (locale === 'fr') return 'Activer la musique de fond';
  if (locale === 'ja') return 'BGMをオンにする';
  return 'Turn background music on';
}

function getCameraAccessibilityLabel(enabled: boolean, locale: 'fr' | 'en' | 'ja') {
  if (enabled) {
    if (locale === 'fr') return 'Désactiver le bonus caméra';
    if (locale === 'ja') return 'カメラボーナスをオフにする';
    return 'Turn camera bonus off';
  }

  if (locale === 'fr') return 'Activer le bonus caméra';
  if (locale === 'ja') return 'カメラボーナスをオンにする';
  return 'Turn camera bonus on';
}

function getPauseAccessibilityLabel(paused: boolean, locale: 'fr' | 'en' | 'ja') {
  if (paused) {
    if (locale === 'fr') return 'Reprendre';
    if (locale === 'ja') return '再開';
    return 'Resume';
  }

  if (locale === 'fr') return 'Mettre en pause';
  if (locale === 'ja') return '一時停止';
  return 'Pause';
}

function getExitAccessibilityLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Quitter la séance';
  if (locale === 'ja') return 'セッションを終了';
  return 'Exit session';
}

function getPostureGuideLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Posture à imiter';
  if (locale === 'ja') return 'まねする姿勢';
  return 'Posture to copy';
}

function getCameraPreviewLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Votre caméra';
  if (locale === 'ja') return 'あなたのカメラ';
  return 'Your camera';
}

function getCameraInstruction(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Imitez l’image ci-dessus';
  if (locale === 'ja') return '上の画像をまねしてください';
  return 'Match the image above';
}

function getCameraStabilityInstruction(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Restez stable et bougez lentement';
  if (locale === 'ja') return '安定してゆっくり動きましょう';
  return 'Stay stable and move slowly';
}

function getCameraBonusProgressLabel(bonus: number, locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return `Bonus caméra : ${bonus}/${MAX_CAMERA_BONUS_PER_WORKOUT}`;
  if (locale === 'ja') return `カメラボーナス：${bonus}/${MAX_CAMERA_BONUS_PER_WORKOUT}`;
  return `Camera bonus: ${bonus}/${MAX_CAMERA_BONUS_PER_WORKOUT}`;
}

function getCameraHoldLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Maintenez 10 s pour le bonus';
  if (locale === 'ja') return '10秒キープでボーナス';
  return 'Hold 10s for bonus';
}

function getCameraBonusFeedback(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'ja') return 'ボーナス +1';
  return 'Bonus +1';
}

function getCameraPrivacyNote(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Images non enregistrées.';
  if (locale === 'ja') return '画像は保存されません。';
  return 'Images are not saved.';
}

function getVisualGuideFallbackLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Guide visuel';
  if (locale === 'ja') return '見本ガイド';
  return 'Visual guide';
}

const restIllustrationKeys = ['rest_seated'];
const CAMERA_BONUS_HOLD_SECONDS = 10;

function TimerControlButton({
  accessibilityLabel,
  active,
  caption,
  destructive,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  active?: boolean;
  caption: string;
  destructive?: boolean;
  icon: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.controlButton,
        active && styles.controlButtonActive,
        destructive && styles.controlButtonDestructive,
      ]}
    >
      <Text
        style={[
          styles.controlIcon,
          active && styles.controlIconActive,
          destructive && styles.controlIconDestructive,
        ]}
      >
        {icon}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.72}
        style={[
          styles.controlCaption,
          active && styles.controlCaptionActive,
          destructive && styles.controlCaptionDestructive,
        ]}
      >
        {caption}
      </Text>
    </Pressable>
  );
}

export function WorkoutTimerScreen({ navigation, route }: Props) {
  const { locale, t } = useI18n();
  const { bgmLibraryAccess, isPro } = useProAccess();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const {
    awardCameraBonus,
    getWorkoutCameraBonus,
    hasAcceptedCameraConsent,
    isCameraBonusEnabled,
    setCameraBonusEnabled,
  } = useCameraBonus();
  const { isBgmEnabled, isVoiceGuidanceEnabled, setBgmEnabled, setVoiceGuidanceEnabled } =
    useVoiceGuidance();
  const workout = getWorkoutById(route.params.workoutId);
  const steps = useMemo(() => createTimerSteps(route.params.workoutId), [route.params.workoutId]);
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(steps[0]?.durationSeconds ?? 0);
  const [paused, setPaused] = useState(false);
  const [cameraModeEnabled, setCameraModeEnabled] = useState(false);
  const [cameraHoldSeconds, setCameraHoldSeconds] = useState(0);
  const [cameraBonusFeedback, setCameraBonusFeedback] = useState<string | null>(null);
  const [awardedCameraExerciseIds, setAwardedCameraExerciseIds] = useState<string[]>([]);
  const currentStep = steps[stepIndex];
  const voiceAvailable = isVoiceGuidanceAvailable();
  const spokenStepRef = useRef<number | null>(null);

  useEffect(() => {
    if (isVoiceGuidanceEnabled && voiceAvailable) {
      speakWorkoutStart({ locale });
    }

    return () => stopVoiceGuidance();
  }, [isVoiceGuidanceEnabled, locale, voiceAvailable]);

  useEffect(() => {
    if (isBgmEnabled && isBgmAvailable({ libraryAccess: bgmLibraryAccess })) {
      void preloadBgm({ libraryAccess: bgmLibraryAccess });
    }
  }, [bgmLibraryAccess, isBgmEnabled]);

  useEffect(() => {
    if (isBgmEnabled && !paused && isBgmAvailable({ libraryAccess: bgmLibraryAccess })) {
      setBgmVolume(0.3);
      void playBgm({ libraryAccess: bgmLibraryAccess });
    } else {
      stopBgm();
    }

    return () => stopBgm();
  }, [bgmLibraryAccess, isBgmEnabled, paused]);

  useEffect(() => {
    if (!currentStep || paused) {
      return undefined;
    }

    if (remainingSeconds > 0) {
      const intervalId = setInterval(() => {
        setRemainingSeconds((current) => Math.max(current - 1, 0));
      }, 1000);

      return () => clearInterval(intervalId);
    }

    if (stepIndex < steps.length - 1) {
      const nextStep = steps[stepIndex + 1];
      setStepIndex((current) => current + 1);
      setRemainingSeconds(nextStep.durationSeconds);
      return undefined;
    }

    stopVoiceGuidance();
    stopBgm();
    navigation.replace('WorkoutCompletion', { workoutId: route.params.workoutId });
    return undefined;
  }, [currentStep, navigation, paused, remainingSeconds, route.params.workoutId, stepIndex, steps]);

  useEffect(() => {
    if (!currentStep || !isVoiceGuidanceEnabled || !voiceAvailable) {
      stopVoiceGuidance();
      return undefined;
    }

    if (spokenStepRef.current === stepIndex) {
      return undefined;
    }

    spokenStepRef.current = stepIndex;
    const timeoutId = setTimeout(
      () => {
        if (currentStep.type === 'exercise') {
          speakExerciseStart({
            exerciseName: getExerciseName(currentStep.exercise, locale),
            locale,
            shortInstruction: getExerciseInstruction(currentStep.exercise, locale),
          });
          return;
        }

        const upcomingStep = steps[stepIndex + 1];
        speakRestStart({
          locale,
          nextExerciseName:
            upcomingStep?.type === 'exercise'
              ? getExerciseName(upcomingStep.exercise, locale)
              : undefined,
        });
      },
      stepIndex === 0 ? 1200 : 0,
    );

    return () => clearTimeout(timeoutId);
  }, [currentStep, isVoiceGuidanceEnabled, locale, stepIndex, steps, voiceAvailable]);

  useEffect(() => {
    setCameraHoldSeconds(0);
    setCameraBonusFeedback(null);
  }, [stepIndex]);

  useEffect(() => {
    if (
      !ENABLE_CAMERA_BONUS ||
      !workout ||
      !currentStep ||
      currentStep.type !== 'exercise' ||
      !cameraModeEnabled ||
      !cameraPermission?.granted ||
      paused
    ) {
      return undefined;
    }

    if (awardedCameraExerciseIds.includes(currentStep.exercise.id)) {
      setCameraHoldSeconds(CAMERA_BONUS_HOLD_SECONDS);
      return undefined;
    }

    const intervalId = setInterval(() => {
      setCameraHoldSeconds((current) => {
        return Math.min(current + 1, CAMERA_BONUS_HOLD_SECONDS);
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [
    awardedCameraExerciseIds,
    cameraModeEnabled,
    cameraPermission?.granted,
    currentStep,
    paused,
    workout,
  ]);

  useEffect(() => {
    if (
      !ENABLE_CAMERA_BONUS ||
      !workout ||
      !currentStep ||
      currentStep.type !== 'exercise' ||
      !cameraModeEnabled ||
      !cameraPermission?.granted ||
      paused ||
      cameraHoldSeconds < CAMERA_BONUS_HOLD_SECONDS ||
      awardedCameraExerciseIds.includes(currentStep.exercise.id)
    ) {
      return;
    }

    // TODO: Replace this 10-second mock hold with on-device pose detection,
    // exercise-specific landmark rules, no frame upload, and privacy review.
    const result = awardCameraBonus(workout.id);
    setAwardedCameraExerciseIds((current) =>
      current.includes(currentStep.exercise.id) ? current : [...current, currentStep.exercise.id],
    );

    if (result.pointsAwarded > 0) {
      setCameraBonusFeedback(getCameraBonusFeedback(locale));
    }
  }, [
    awardCameraBonus,
    awardedCameraExerciseIds,
    cameraHoldSeconds,
    cameraModeEnabled,
    cameraPermission?.granted,
    currentStep,
    locale,
    paused,
    workout,
  ]);

  useEffect(() => {
    if (
      ENABLE_CAMERA_BONUS &&
      isCameraBonusEnabled &&
      isPro &&
      hasAcceptedCameraConsent &&
      cameraPermission?.granted
    ) {
      setCameraModeEnabled(true);
    }
  }, [cameraPermission?.granted, hasAcceptedCameraConsent, isCameraBonusEnabled, isPro]);

  if (!workout || !currentStep) {
    return (
      <AppScreen>
        <Text style={styles.title}>{t('workouts.listTitle')}</Text>
      </AppScreen>
    );
  }

  const isRest = currentStep.type === 'rest';
  const exercise = isRest ? currentStep.afterExercise : currentStep.exercise;
  const nextStep = steps[stepIndex + 1];
  const nextExercise = isRest && nextStep?.type === 'exercise' ? nextStep.exercise : null;
  const categoryIllustration = getCategoryIllustrationMeta(workout.category);
  const illustrationKey = isRest
    ? restIllustrationKeys[stepIndex % restIllustrationKeys.length]
    : exercise.illustrationKey;
  const illustrationLabel = isRest
    ? getRestIllustrationLabel(locale)
    : getExerciseIllustrationAlt(exercise, locale);
  const cameraBonus = getWorkoutCameraBonus(workout.id);
  const cameraPermissionGranted = cameraPermission?.granted === true;
  const activeCameraMode = ENABLE_CAMERA_BONUS && cameraModeEnabled && cameraPermissionGranted && isPro;
  const handleCameraToggle = async () => {
    if (activeCameraMode) {
      setCameraModeEnabled(false);
      setCameraBonusEnabled(false);
      return;
    }

    if (!ENABLE_CAMERA_BONUS) {
      return;
    }

    if (!isPro) {
      navigation.navigate('Paywall', { workoutId: workout.id });
      return;
    }

    if (!hasAcceptedCameraConsent) {
      navigation.navigate('CameraConsent');
      return;
    }

    setCameraBonusEnabled(true);

    if (!cameraPermissionGranted) {
      const permissionResult = await requestCameraPermission();
      if (!permissionResult.granted) {
        return;
      }
    }

    setCameraModeEnabled(true);
  };
  const handlePauseToggle = () => {
    const nextPaused = !paused;
    setPaused(nextPaused);

    if (nextPaused) {
      stopBgm();
      return;
    }

    if (isBgmEnabled && isBgmAvailable({ libraryAccess: bgmLibraryAccess })) {
      setBgmVolume(0.3);
      void playBgm({ libraryAccess: bgmLibraryAccess });
    }
  };

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={styles.timerPanel}>
        <Text style={styles.kicker}>{getWorkoutTitle(workout, locale)}</Text>

        {activeCameraMode ? (
          <View style={styles.cameraMode}>
            <View style={styles.cameraGuideCard}>
              <Text style={styles.cameraLabel}>{getPostureGuideLabel(locale)}</Text>
              <ExerciseIllustration
                accessibilityLabel={illustrationLabel}
                fallbackIllustrationKey={isRest ? undefined : categoryIllustration.illustrationKey}
                illustrationKey={illustrationKey}
                showGuideLabel={false}
                size="large"
              />
              <Text style={styles.visualFallbackText}>{getVisualGuideFallbackLabel(locale)}</Text>
              <Text style={styles.cameraExerciseName}>
                {isRest ? t('workouts.timerRest') : getExerciseName(exercise, locale)}
              </Text>
              <Text style={styles.cameraInstruction}>
                {isRest ? getCameraStabilityInstruction(locale) : getCameraInstruction(locale)}
              </Text>
            </View>
          </View>
        ) : (
          <>
            <ExerciseIllustration
              accessibilityLabel={illustrationLabel}
              fallbackIllustrationKey={isRest ? undefined : categoryIllustration.illustrationKey}
              illustrationKey={illustrationKey}
              size="large"
            />
            <View style={styles.guidanceBox}>
              <Text style={styles.guidanceText}>{t('illustrations.gentleMovement')}</Text>
              <Text style={styles.guidanceText}>{t('illustrations.followSteps')}</Text>
            </View>
          </>
        )}

        <Text style={styles.phase}>{isRest ? t('workouts.timerRest') : t('workouts.timerExercise')}</Text>
        <Text style={styles.time}>{formatTime(remainingSeconds)}</Text>
        {activeCameraMode ? (
          <View style={styles.cameraStatusBox}>
            <Text style={styles.cameraProgress}>{getCameraBonusProgressLabel(cameraBonus, locale)}</Text>
            <Text style={styles.cameraHoldText}>
              {cameraBonusFeedback ??
                (isRest
                  ? getCameraStabilityInstruction(locale)
                  : `${getCameraHoldLabel(locale)} · ${cameraHoldSeconds}/${CAMERA_BONUS_HOLD_SECONDS}s`)}
            </Text>
          </View>
        ) : null}
        <View style={styles.controlRow}>
          <TimerControlButton
            accessibilityLabel={getVoiceAccessibilityLabel(isVoiceGuidanceEnabled, locale)}
            active={isVoiceGuidanceEnabled}
            caption={getVoiceCaption(locale)}
            icon={isVoiceGuidanceEnabled ? '🔊' : '🔇'}
            onPress={() => {
              if (isVoiceGuidanceEnabled) {
                stopVoiceGuidance();
              }
              setVoiceGuidanceEnabled(!isVoiceGuidanceEnabled);
            }}
          />
          <TimerControlButton
            accessibilityLabel={getBgmAccessibilityLabel(isBgmEnabled, locale)}
            active={isBgmEnabled}
            caption={getMusicCaption(locale)}
            icon={isBgmEnabled ? '♪' : '♩'}
            onPress={() => {
              if (isBgmEnabled) {
                stopBgm();
              } else {
                setBgmVolume(0.3);
              }
              setBgmEnabled(!isBgmEnabled);
            }}
          />
          {ENABLE_CAMERA_BONUS ? (
            <TimerControlButton
              accessibilityLabel={getCameraAccessibilityLabel(activeCameraMode, locale)}
              active={activeCameraMode}
              caption={getCameraCaption(locale)}
              icon={activeCameraMode ? '📷' : '▧'}
              onPress={() => void handleCameraToggle()}
            />
          ) : null}
          <TimerControlButton
            accessibilityLabel={getPauseAccessibilityLabel(paused, locale)}
            active={paused}
            caption={getPauseCaption(paused, locale)}
            icon={paused ? '▶' : '⏸'}
            onPress={handlePauseToggle}
          />
          <TimerControlButton
            accessibilityLabel={getExitAccessibilityLabel(locale)}
            caption={getExitCaption(locale)}
            destructive
            icon="×"
            onPress={() => {
              stopVoiceGuidance();
              stopBgm();
              if (TEMP_AWARD_POINTS_ON_WORKOUT_EXIT_FOR_SCREENSHOTS) {
                navigation.replace('WorkoutCompletion', { workoutId: route.params.workoutId });
                return;
              }
              navigation.replace('MainTabs', { screen: 'Home' });
            }}
          />
        </View>
        <Text style={styles.exerciseName}>
          {isRest ? t('workouts.timerRest') : getExerciseName(exercise, locale)}
        </Text>
        <Text style={styles.description}>
          {isRest && nextExercise
            ? `${getNextMovementLabel(locale)}: ${getExerciseName(nextExercise, locale)}`
            : isRest
              ? getRestDescription(locale)
              : getExerciseInstruction(exercise, locale)}
        </Text>
        {activeCameraMode ? (
          <View style={[styles.cameraGuideCard, isRest && styles.cameraRestPreview]}>
            <Text style={styles.cameraLabel}>{getCameraPreviewLabel(locale)}</Text>
            <CameraView facing="front" style={styles.cameraPreview} />
            <Text style={styles.cameraPrivacy}>{getCameraPrivacyNote(locale)}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('workouts.countSoundCue')}</Text>
        <Text style={styles.description}>{exercise.countCue}</Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('workouts.safetyTitle')}</Text>
        <Text style={styles.description}>{getWorkoutSafetyNote(workout, locale)}</Text>
      </View>

    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
  },
  timerPanel: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  kicker: {
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  phase: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  time: {
    color: appTheme.colors.primaryStrong,
    fontSize: 76,
    fontWeight: '800',
  },
  controlRow: {
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
    justifyContent: 'center',
    width: '100%',
  },
  controlButton: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    flex: 1,
    gap: 2,
    justifyContent: 'center',
    maxWidth: 64,
    minHeight: 64,
    minWidth: 0,
    paddingHorizontal: appTheme.spacing.xs,
    paddingVertical: appTheme.spacing.sm,
  },
  controlButtonActive: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
  },
  controlButtonDestructive: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.warning,
  },
  controlIcon: {
    color: appTheme.colors.mutedText,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
    textAlign: 'center',
  },
  controlIconActive: {
    color: appTheme.colors.primaryStrong,
  },
  controlIconDestructive: {
    color: appTheme.colors.warning,
  },
  controlCaption: {
    color: appTheme.colors.mutedText,
    fontSize: 11,
    fontWeight: '900',
    lineHeight: 14,
    textAlign: 'center',
    width: '100%',
  },
  controlCaptionActive: {
    color: appTheme.colors.primaryStrong,
  },
  controlCaptionDestructive: {
    color: appTheme.colors.warning,
  },
  exerciseName: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
    textAlign: 'center',
  },
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  guidanceBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderRadius: appTheme.radius.sm,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
    width: '100%',
  },
  guidanceText: {
    color: appTheme.colors.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 23,
    textAlign: 'center',
  },
  cameraMode: {
    gap: appTheme.spacing.md,
    width: '100%',
  },
  cameraGuideCard: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.sm,
    width: '100%',
  },
  cameraRestPreview: {
    opacity: 0.82,
  },
  cameraLabel: {
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
  },
  cameraInstruction: {
    color: appTheme.colors.text,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    textAlign: 'center',
  },
  cameraExerciseName: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
    textAlign: 'center',
  },
  visualFallbackText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 17,
    textAlign: 'center',
  },
  cameraStatusBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.sm,
    width: '100%',
  },
  cameraProgress: {
    color: appTheme.colors.primaryStrong,
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
  },
  cameraHoldText: {
    color: appTheme.colors.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
    textAlign: 'center',
  },
  cameraPreview: {
    borderRadius: appTheme.radius.sm,
    height: 180,
    overflow: 'hidden',
    width: '100%',
  },
  cameraPrivacy: {
    color: appTheme.colors.mutedText,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
    textAlign: 'center',
  },
});
