import type { UserProfile } from '../../profile/domain/profile';
import { progressMetrics, type UserCategoryScores } from '../../progress/domain/progress';
import type { Workout, WorkoutCategory } from '../domain/workout';
import { allWorkouts } from './workoutSelectors';

export type RecommendationReason =
  | 'balancedScore'
  | 'lowestCategory'
  | 'profileMatch'
  | 'afterCompletion';

export type RecommendedWorkout = {
  workout: Workout;
  reason: RecommendationReason;
};

function getLowestCategories(scores: UserCategoryScores) {
  return [...progressMetrics]
    .sort((left, right) => scores[left.key] - scores[right.key])
    .map((metric) => metric.category);
}

function isSeatedFriendly(workout: Workout) {
  const text = `${workout.titleEn} ${workout.descriptionEn} ${workout.exercises
    .map((exercise) => `${exercise.nameEn} ${exercise.instructionEn}`)
    .join(' ')}`.toLowerCase();

  return (
    text.includes('seated') ||
    workout.category === 'breathingRelaxation' ||
    workout.category === 'coreStability' ||
    workout.category === 'flexibility'
  );
}

function pickFirstAvailable(workouts: Workout[], completedWorkoutIds: string[]) {
  return workouts.find((workout) => !completedWorkoutIds.includes(workout.id)) ?? workouts[0];
}

export function getRecommendedWorkout(params: {
  scores: UserCategoryScores;
  profile: UserProfile | null;
  completedWorkoutIds: string[];
  lastCompletedWorkoutId: string | null;
  priorityCategory?: WorkoutCategory;
}): RecommendedWorkout {
  const hasAnyScore = progressMetrics.some((metric) => params.scores[metric.key] > 0);
  const availableWorkouts = allWorkouts.filter(
    (workout) => !params.completedWorkoutIds.includes(workout.id),
  );
  const sessionPool = availableWorkouts.length > 0 ? availableWorkouts : allWorkouts;

  if (!hasAnyScore) {
    if (params.priorityCategory) {
      const priorityStarter = sessionPool.filter(
        (workout) =>
          workout.category === params.priorityCategory && workout.difficulty === 'beginner',
      );
      const workout = pickFirstAvailable(priorityStarter, params.completedWorkoutIds);

      if (workout) {
        return {
          workout,
          reason: params.profile ? 'profileMatch' : 'balancedScore',
        };
      }
    }

    const gentleStarter = sessionPool.filter(
      (workout) =>
        workout.difficulty === 'beginner' &&
        (workout.category === 'postureSupport' || workout.category === 'breathingRelaxation'),
    );

    return {
      workout: pickFirstAvailable(gentleStarter, params.completedWorkoutIds),
      reason: params.profile ? 'profileMatch' : 'balancedScore',
    };
  }

  const lastCompletedWorkout = params.lastCompletedWorkoutId
    ? allWorkouts.find((workout) => workout.id === params.lastCompletedWorkoutId)
    : null;
  const lowestCategories = getLowestCategories(params.scores);
  const preferredCategories = lowestCategories.filter(
    (category) => category !== lastCompletedWorkout?.category,
  );
  const categoryOrder = preferredCategories.length > 0 ? preferredCategories : lowestCategories;
  const prioritizedCategoryOrder = params.priorityCategory
    ? [
        params.priorityCategory,
        ...categoryOrder.filter((category) => category !== params.priorityCategory),
      ]
    : categoryOrder;
  const profileNeedsSeated = params.profile?.mobilityLevel === 'mostlySeated';
  const profileNeedsGentle = params.profile?.comfortLevel === 'veryGentle';

  for (const category of prioritizedCategoryOrder) {
    let candidates = sessionPool.filter((workout) => workout.category === category);

    if (profileNeedsSeated) {
      const seatedCandidates = candidates.filter(isSeatedFriendly);
      candidates = seatedCandidates.length > 0 ? seatedCandidates : candidates;
    }

    if (profileNeedsGentle) {
      const beginnerCandidates = candidates.filter((workout) => workout.difficulty === 'beginner');
      candidates = beginnerCandidates.length > 0 ? beginnerCandidates : candidates;
    }

    const workout = pickFirstAvailable(candidates, params.completedWorkoutIds);

    if (workout) {
      return {
        workout,
        reason:
          lastCompletedWorkout && workout.category !== lastCompletedWorkout.category
            ? 'afterCompletion'
            : profileNeedsSeated || profileNeedsGentle
              ? 'profileMatch'
              : 'lowestCategory',
      };
    }
  }

  return {
    workout: sessionPool[0],
    reason: 'balancedScore',
  };
}

export function getRecommendationReasonLabel(reason: RecommendationReason, locale: 'fr' | 'en') {
  const labels: Record<RecommendationReason, { fr: string; en: string }> = {
    balancedScore: {
      fr: 'Cette séance aide à équilibrer votre score DailyFit7.',
      en: 'This session helps balance your DailyFit7 score.',
    },
    lowestCategory: {
      fr: 'Choisie car cette catégorie est votre score le plus bas.',
      en: 'Chosen because this category has your lowest score.',
    },
    profileMatch: {
      fr: 'Séance douce adaptée à votre profil.',
      en: 'A gentle session matched to your profile.',
    },
    afterCompletion: {
      fr: 'Nouvelle recommandation après votre dernière séance.',
      en: 'New recommendation after your last session.',
    },
  };

  return labels[reason][locale];
}

export function getCategoryForLowestScore(scores: UserCategoryScores): WorkoutCategory {
  return getLowestCategories(scores)[0];
}
