import type { Locale } from '../../../i18n/translations';
import { calculateBmi, type BmiCategory } from '../../profile/application/personalizedGuidance';
import type { ProfileGoal, UserProfile } from '../../profile/domain/profile';
import { progressMetrics, type UserCategoryScores } from '../../progress/domain/progress';
import type { Workout, WorkoutCategory } from '../../workouts/domain/workout';
import { getCategoryLabel, getDifficultyLabel } from '../../workouts/application/workoutSelectors';

export type SevenDayPlanDay = {
  dayNumber: number;
  dayLabel: string;
  workout: Workout;
  category: WorkoutCategory;
  durationLabel: string;
  reason: string;
  intensityLabel: string;
};

export type GenerateSevenDayPlanInput = {
  availableWorkouts: Workout[];
  completedWorkoutIds: string[];
  locale: Locale;
  profile: UserProfile | null;
  scores: UserCategoryScores;
};

const zeroScoreOrder: WorkoutCategory[] = [
  'postureSupport',
  'breathingRelaxation',
  'flexibility',
  'balance',
  'legStrength',
  'coreStability',
  'lightCardio',
];

const goalCategoryBoosts: Record<ProfileGoal, WorkoutCategory[]> = {
  balance: ['balance', 'balance'],
  flexibility: ['flexibility', 'flexibility'],
  generalHealth: [],
  strength: ['legStrength', 'coreStability', 'legStrength'],
  weightLoss: ['lightCardio', 'legStrength'],
};

function getDayLabel(dayNumber: number, locale: Locale) {
  if (locale === 'fr') return `Jour ${dayNumber}`;
  if (locale === 'ja') return `${dayNumber}日目`;
  return `Day ${dayNumber}`;
}

function getBaseCategoryOrder(scores: UserCategoryScores) {
  const hasAnyScore = progressMetrics.some((metric) => scores[metric.key] > 0);

  if (!hasAnyScore) {
    return zeroScoreOrder;
  }

  return [...progressMetrics]
    .sort((left, right) => scores[left.key] - scores[right.key])
    .map((metric) => metric.category);
}

function isOverused(category: WorkoutCategory, selected: WorkoutCategory[], goal?: ProfileGoal) {
  const count = selected.filter((item) => item === category).length;

  if (goal === 'balance' && category === 'balance') return count >= 2;
  if (goal === 'strength' && (category === 'legStrength' || category === 'coreStability')) return count >= 2;
  if (goal === 'flexibility' && category === 'flexibility') return count >= 2;

  return count >= 1 && selected.length < 5;
}

function buildCategoryPlan(scores: UserCategoryScores, profile: UserProfile | null) {
  const weightedOrder = [...(profile ? goalCategoryBoosts[profile.goal] : []), ...getBaseCategoryOrder(scores)];
  const selected: WorkoutCategory[] = [];

  for (let index = 0; index < 7; index += 1) {
    const previousCategory = selected[index - 1];
    const nextCategory =
      weightedOrder.find(
        (category) => category !== previousCategory && !isOverused(category, selected, profile?.goal),
      ) ??
      weightedOrder.find((category) => category !== previousCategory) ??
      weightedOrder[0];

    selected.push(nextCategory);
  }

  return selected;
}

function workoutSearchText(workout: Workout) {
  return [
    workout.titleFr,
    workout.titleEn,
    workout.descriptionFr,
    workout.descriptionEn,
    ...workout.exercises.flatMap((exercise) => [
      exercise.nameFr,
      exercise.nameEn,
      exercise.instructionFr,
      exercise.instructionEn,
      exercise.illustrationKey,
    ]),
  ]
    .join(' ')
    .toLowerCase();
}

function isSeatedFriendly(workout: Workout) {
  const text = workoutSearchText(workout);
  return (
    text.includes('seated') ||
    text.includes('assis') ||
    text.includes('assise') ||
    text.includes('chair') ||
    text.includes('chaise')
  );
}

function isChairSupported(workout: Workout) {
  const text = workoutSearchText(workout);
  return text.includes('chair') || text.includes('chaise') || text.includes('supported') || text.includes('soutien');
}

function getBmiCategory(profile: UserProfile | null): BmiCategory | null {
  return profile ? calculateBmi(profile)?.category ?? null : null;
}

function chooseWorkout(params: {
  availableWorkouts: Workout[];
  bmiCategory: BmiCategory | null;
  category: WorkoutCategory;
  completedWorkoutIds: string[];
  profile: UserProfile | null;
  selectedWorkoutIds: string[];
}) {
  const { availableWorkouts, bmiCategory, category, completedWorkoutIds, profile, selectedWorkoutIds } = params;
  let candidates = availableWorkouts.filter((workout) => workout.category === category);

  if (candidates.length === 0) {
    candidates = availableWorkouts;
  }

  const recentCompletedIds = completedWorkoutIds.slice(-3);
  const notRecentlyCompleted = candidates.filter((workout) => !recentCompletedIds.includes(workout.id));
  if (notRecentlyCompleted.length > 0) {
    candidates = notRecentlyCompleted;
  }

  if (profile?.mobilityLevel === 'mostlySeated') {
    const seated = candidates.filter(isSeatedFriendly);
    if (seated.length > 0) candidates = seated;
  }

  if (profile?.mobilityLevel === 'standingWithChair') {
    const chairSupported = candidates.filter(isChairSupported);
    if (chairSupported.length > 0) candidates = chairSupported;
  }

  if (profile?.comfortLevel === 'veryGentle' || bmiCategory === 'underweight') {
    const beginner = candidates.filter((workout) => workout.difficulty === 'beginner');
    if (beginner.length > 0) candidates = beginner;
  }

  if (bmiCategory === 'overweight' || bmiCategory === 'obesity') {
    const lowImpact = candidates.filter((workout) => workout.difficulty === 'beginner' || isChairSupported(workout));
    if (lowImpact.length > 0) candidates = lowImpact;
  }

  return candidates.find((workout) => !selectedWorkoutIds.includes(workout.id)) ?? candidates[0] ?? availableWorkouts[0];
}

function getReason(params: {
  bmiCategory: BmiCategory | null;
  category: WorkoutCategory;
  locale: Locale;
  profile: UserProfile | null;
}) {
  const { bmiCategory, category, locale, profile } = params;

  if (profile?.mobilityLevel === 'mostlySeated') {
    if (locale === 'fr') return 'Adapté aux mouvements assis.';
    if (locale === 'ja') return '座ってできる動きを優先します。';
    return 'Matched to seated movement.';
  }

  if (profile?.comfortLevel === 'veryGentle' || bmiCategory === 'underweight') {
    if (locale === 'fr') return 'Séance très douce.';
    if (locale === 'ja') return 'とてもやさしい運動です。';
    return 'Very gentle session.';
  }

  if (bmiCategory === 'overweight' || bmiCategory === 'obesity') {
    if (locale === 'fr') return 'Court, régulier et sans impact.';
    if (locale === 'ja') return '短く、続けやすい低負荷の運動です。';
    return 'Short, regular, and low impact.';
  }

  if (locale === 'fr') return `${getCategoryLabel(category, locale)} fait partie de vos priorités.`;
  if (locale === 'ja') return `${getCategoryLabel(category, locale)}を優先します。`;
  return `${getCategoryLabel(category, locale)} is a priority area.`;
}

export function generateSevenDayPlan(input: GenerateSevenDayPlanInput): SevenDayPlanDay[] {
  const bmiCategory = getBmiCategory(input.profile);
  const categories = buildCategoryPlan(input.scores, input.profile);
  const selectedWorkoutIds: string[] = [];

  return categories.map((category, index) => {
    const workout = chooseWorkout({
      availableWorkouts: input.availableWorkouts,
      bmiCategory,
      category,
      completedWorkoutIds: input.completedWorkoutIds,
      profile: input.profile,
      selectedWorkoutIds,
    });

    selectedWorkoutIds.push(workout.id);

    return {
      dayNumber: index + 1,
      dayLabel: getDayLabel(index + 1, input.locale),
      workout,
      category: workout.category,
      durationLabel: '3 min',
      reason: getReason({ bmiCategory, category: workout.category, locale: input.locale, profile: input.profile }),
      intensityLabel: getDifficultyLabel(workout.difficulty, input.locale),
    };
  });
}
