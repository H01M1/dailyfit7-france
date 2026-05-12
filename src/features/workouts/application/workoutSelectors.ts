import type { Locale } from '../../../i18n/translations';
import type { Workout, WorkoutCategory, WorkoutDifficulty, WorkoutExercise } from '../domain/workout';
import { seedWorkouts } from '../infrastructure/seedWorkouts';

export const allWorkouts = seedWorkouts;

export function getWorkoutById(workoutId: string) {
  return allWorkouts.find((workout) => workout.id === workoutId);
}

export function getWorkoutsByCategory(category: WorkoutCategory | 'all') {
  if (category === 'all') {
    return allWorkouts;
  }

  return allWorkouts.filter((workout) => workout.category === category);
}

export function getWorkoutTitle(workout: Workout, locale: Locale) {
  return locale === 'fr' ? workout.titleFr : workout.titleEn;
}

export function getWorkoutDescription(workout: Workout, locale: Locale) {
  return locale === 'fr' ? workout.descriptionFr : workout.descriptionEn;
}

export function getWorkoutSafetyNote(workout: Workout, locale: Locale) {
  return locale === 'fr' ? workout.safetyNoteFr : workout.safetyNoteEn;
}

export function getExerciseName(exercise: WorkoutExercise, locale: Locale) {
  return locale === 'fr' ? exercise.nameFr : exercise.nameEn;
}

export function getExerciseInstruction(exercise: WorkoutExercise, locale: Locale) {
  return locale === 'fr' ? exercise.instructionFr : exercise.instructionEn;
}

export function getExerciseIllustrationAlt(exercise: WorkoutExercise, locale: Locale) {
  return locale === 'fr' ? exercise.illustrationAltFr : exercise.illustrationAltEn;
}

export function getExerciseVisualSteps(exercise: WorkoutExercise, locale: Locale) {
  return locale === 'fr' ? exercise.visualStepsFr : exercise.visualStepsEn;
}

export function getDifficultyLabel(difficulty: WorkoutDifficulty, locale: Locale) {
  if (locale === 'fr') {
    return difficulty === 'beginner' ? 'Débutant' : 'Intermédiaire';
  }
  if (locale === 'ja') {
    return difficulty === 'beginner' ? '初級' : '中級';
  }

  return difficulty === 'beginner' ? 'Beginner' : 'Intermediate';
}

export function getCategoryLabel(category: WorkoutCategory | 'all', locale: Locale) {
  const labels: Record<WorkoutCategory | 'all', { fr: string; en: string; ja: string }> = {
    all: { fr: 'Tous', en: 'All', ja: 'すべて' },
    postureSupport: { fr: 'Posture', en: 'Posture', ja: '姿勢' },
    legStrength: { fr: 'Jambes', en: 'Legs', ja: '脚' },
    balance: { fr: 'Équilibre', en: 'Balance', ja: 'バランス' },
    flexibility: { fr: 'Souplesse', en: 'Flexibility', ja: '柔軟性' },
    breathingRelaxation: { fr: 'Respiration', en: 'Breathing', ja: '呼吸' },
    coreStability: { fr: 'Centre stable', en: 'Core', ja: '体幹' },
    lightCardio: { fr: 'Cardio léger', en: 'Light cardio', ja: '軽い有酸素' },
  };

  return labels[category][locale];
}
