import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { getCategoryIllustrationMeta } from '../../../assets/illustrations/illustrationMap';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import { useVoiceGuidance } from '../application/VoiceGuidanceProvider';
import {
  getCategoryLabel,
  getDifficultyLabel,
  getExerciseIllustrationAlt,
  getExerciseInstruction,
  getExerciseName,
  getExerciseVisualSteps,
  getWorkoutById,
  getWorkoutSafetyNote,
  getWorkoutTitle,
} from '../application/workoutSelectors';
import { isBgmAvailable, preloadBgm } from '../services/bgmService';
import { ExerciseIllustration } from './ExerciseIllustration';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutDetail'>;

function getStartSubtitle(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Séance douce de 3 minutes, à votre rythme.';
  if (locale === 'ja') return '自分のペースでできる3分のやさしい運動です。';
  return 'Gentle 3-minute session at your own pace.';
}

function getBackHomeLabel(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') return 'Retour à l’accueil';
  if (locale === 'ja') return 'ホームに戻る';
  return 'Back to Home';
}

export function WorkoutDetailScreen({ navigation, route }: Props) {
  const { locale, t } = useI18n();
  const { bgmLibraryAccess, canStartWorkoutToday } = useProAccess();
  const { isBgmEnabled } = useVoiceGuidance();
  const workout = getWorkoutById(route.params.workoutId);

  useEffect(() => {
    if (isBgmEnabled && isBgmAvailable({ libraryAccess: bgmLibraryAccess })) {
      void preloadBgm({ libraryAccess: bgmLibraryAccess });
    }
  }, [bgmLibraryAccess, isBgmEnabled]);

  if (!workout) {
    return (
      <AppScreen>
        <Text style={styles.title}>{t('workouts.listTitle')}</Text>
      </AppScreen>
    );
  }

  const categoryIllustration = getCategoryIllustrationMeta(workout.category);
  const startWorkout = () => {
    if (canStartWorkoutToday) {
      navigation.navigate('WorkoutTimer', { workoutId: workout.id });
      return;
    }

    navigation.navigate('Paywall', { workoutId: workout.id });
  };

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{getWorkoutTitle(workout, locale)}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaPill}>{getCategoryLabel(workout.category, locale)}</Text>
          <Text style={styles.metaPill}>{getDifficultyLabel(workout.difficulty, locale)}</Text>
          <Text style={styles.metaPill}>{t('workouts.duration')}</Text>
        </View>
        <PrimaryButton label={t('workouts.startWorkout')} onPress={startWorkout} />
        <Text numberOfLines={2} style={styles.startSubtitle}>{getStartSubtitle(locale)}</Text>
      </View>

      <ExerciseIllustration
        accessibilityLabel={locale === 'fr' ? categoryIllustration.illustrationAltFr : categoryIllustration.illustrationAltEn}
        illustrationKey={categoryIllustration.illustrationKey}
        size="large"
      />

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('workouts.exercisesTitle')}</Text>
        {workout.exercises.map((exercise, index) => (
          <View key={exercise.id} style={styles.exerciseRow}>
            <Text style={styles.exerciseTitle}>{index + 1}. {getExerciseName(exercise, locale)}</Text>
            <ExerciseIllustration
              accessibilityLabel={getExerciseIllustrationAlt(exercise, locale)}
              fallbackIllustrationKey={categoryIllustration.illustrationKey}
              illustrationKey={exercise.illustrationKey}
            />
            <View style={styles.guidanceBox}>
              <Text style={styles.guidanceText}>{t('illustrations.gentleMovement')}</Text>
              <Text style={styles.guidanceText}>{t('illustrations.followSteps')}</Text>
              <Text style={styles.guidanceText}>{t('illustrations.chairNearby')}</Text>
            </View>
            <View style={styles.visualSteps}>
              {getExerciseVisualSteps(exercise, locale).map((step, stepIndex) => (
                <Text key={`${exercise.id}-step-${stepIndex}`} style={styles.stepText}>{stepIndex + 1}. {step}</Text>
              ))}
            </View>
            <Text style={styles.shortInstruction} numberOfLines={2}>{getExerciseInstruction(exercise, locale)}</Text>
            <Text style={styles.exerciseMeta}>{exercise.durationSeconds}s + {exercise.restSeconds}s {t('workouts.timerRest').toLowerCase()}</Text>
          </View>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>{t('workouts.safetyTitle')}</Text>
        <Text style={styles.description}>{getWorkoutSafetyNote(workout, locale)}</Text>
      </View>

      <View style={styles.homeReturn}>
        <SecondaryButton label={getBackHomeLabel(locale)} onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  title: { ...appTheme.typography.title, color: appTheme.colors.text },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: appTheme.spacing.sm },
  metaPill: {
    backgroundColor: appTheme.colors.accentLight,
    borderRadius: appTheme.radius.sm,
    color: appTheme.colors.primaryStrong,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 19,
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: appTheme.spacing.xs,
  },
  description: { ...appTheme.typography.body, color: appTheme.colors.mutedText },
  startSubtitle: { color: appTheme.colors.mutedText, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: { ...appTheme.typography.header, color: appTheme.colors.text },
  exerciseRow: { borderTopColor: appTheme.colors.border, borderTopWidth: 1, gap: appTheme.spacing.xs, paddingTop: appTheme.spacing.md },
  exerciseTitle: { color: appTheme.colors.text, fontSize: 19, fontWeight: '800' },
  exerciseMeta: { color: appTheme.colors.primaryStrong, fontSize: 16, fontWeight: '800' },
  visualSteps: { gap: appTheme.spacing.xs },
  guidanceBox: { backgroundColor: appTheme.colors.accentLight, borderRadius: appTheme.radius.sm, gap: appTheme.spacing.xs, padding: appTheme.spacing.md },
  guidanceText: { color: appTheme.colors.text, fontSize: 16, fontWeight: '700', lineHeight: 23 },
  stepText: { color: appTheme.colors.text, fontSize: 17, fontWeight: '700', lineHeight: 24 },
  shortInstruction: { color: appTheme.colors.mutedText, fontSize: 17, lineHeight: 24 },
  homeReturn: { paddingBottom: appTheme.spacing.md },
});
