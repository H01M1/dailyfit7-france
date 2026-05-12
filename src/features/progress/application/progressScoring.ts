import type { Locale } from '../../../i18n/translations';
import type { Workout } from '../../workouts/domain/workout';
import type { ProgressMetricKey, ScoreHistoryEntry, UserCategoryScores } from '../domain/progress';
import { progressMetrics } from '../domain/progress';

export const initialScores: UserCategoryScores = {
  posture: 0,
  legs: 0,
  balance: 0,
  flexibility: 0,
  breathing: 0,
  core: 0,
  cardio: 0,
  updatedAt: null,
  lastDecayDateKey: null,
};

export function clampScore(score: number) {
  return Math.max(0, score);
}

export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getMetricKeyForWorkout(workout: Workout): ProgressMetricKey {
  const metric = progressMetrics.find((item) => item.category === workout.category);

  if (!metric) {
    return 'posture';
  }

  return metric.key;
}

export function getMetricLabel(metricKey: ProgressMetricKey, locale: Locale) {
  const metric = progressMetrics.find((item) => item.key === metricKey);

  if (!metric) {
    return locale === 'ja' ? '姿勢' : 'Posture';
  }

  if (locale === 'fr') return metric.labelFr;
  if (locale === 'ja') {
    const labels: Record<ProgressMetricKey, string> = {
      balance: 'バランス',
      breathing: '呼吸',
      cardio: '軽い有酸素',
      core: '体幹',
      flexibility: '柔軟性',
      legs: '脚',
      posture: '姿勢',
    };
    return labels[metric.key];
  }
  return metric.labelEn;
}

export function getOverallScore(scores: UserCategoryScores) {
  const total = progressMetrics.reduce((sum, metric) => sum + scores[metric.key], 0);
  return Math.round(total);
}

export function getWorkoutCompletionPoints(workout: Workout) {
  return workout.difficulty === 'intermediate' ? 4 : 3;
}

type CategoryPointChange = {
  metricKey: ProgressMetricKey;
  points: number;
};

function getSortedMetricKeysByScore(scores: UserCategoryScores, direction: 'ascending' | 'descending') {
  return [...progressMetrics]
    .map((metric, index) => ({ index, key: metric.key, score: scores[metric.key] }))
    .sort((left, right) => {
      const scoreDifference =
        direction === 'ascending' ? left.score - right.score : right.score - left.score;

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return left.index - right.index;
    })
    .map((item) => item.key);
}

export function distributeBonusPointsEvenly(params: {
  points: number;
  scores: UserCategoryScores;
}) {
  let nextScores: UserCategoryScores = { ...params.scores };
  const changes = new Map<ProgressMetricKey, number>();
  const iterations = Math.max(0, Math.floor(params.points));

  for (let index = 0; index < iterations; index += 1) {
    const metricKey = getSortedMetricKeysByScore(nextScores, 'ascending')[0];
    nextScores = {
      ...nextScores,
      [metricKey]: nextScores[metricKey] + 1,
    };
    changes.set(metricKey, (changes.get(metricKey) ?? 0) + 1);
  }

  return {
    scores: nextScores,
    changes: [...changes.entries()].map<CategoryPointChange>(([metricKey, points]) => ({
      metricKey,
      points,
    })),
  };
}

export function subtractPointsFromHighest(params: {
  points: number;
  scores: UserCategoryScores;
}) {
  let nextScores: UserCategoryScores = { ...params.scores };
  const changes = new Map<ProgressMetricKey, number>();
  const iterations = Math.max(0, Math.floor(params.points));

  for (let index = 0; index < iterations; index += 1) {
    const metricKey = getSortedMetricKeysByScore(nextScores, 'descending').find(
      (key) => nextScores[key] > 0,
    );

    if (!metricKey) {
      break;
    }

    nextScores = {
      ...nextScores,
      [metricKey]: Math.max(0, nextScores[metricKey] - 1),
    };
    changes.set(metricKey, (changes.get(metricKey) ?? 0) - 1);
  }

  return {
    scores: nextScores,
    changes: [...changes.entries()].map<CategoryPointChange>(([metricKey, points]) => ({
      metricKey,
      points,
    })),
  };
}

export function getWeeklyTrend(history: ScoreHistoryEntry[]) {
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const todayKey = getTodayKey(new Date(now));
  const yesterdayKey = getTodayKey(new Date(now - oneDayMs));

  const todayChange = history
    .filter((entry) => getTodayKey(new Date(entry.createdAt)) === todayKey)
    .reduce((sum, entry) => sum + entry.changeAmount, 0);
  const yesterdayChange = history
    .filter((entry) => getTodayKey(new Date(entry.createdAt)) === yesterdayKey)
    .reduce((sum, entry) => sum + entry.changeAmount, 0);

  return {
    todayChange,
    yesterdayChange,
    difference: todayChange - yesterdayChange,
  };
}

export function applyDailyInactivityDecay(params: {
  scores: UserCategoryScores;
  history: ScoreHistoryEntry[];
  todayKey?: string;
  yesterdayKey?: string;
  now?: Date;
}) {
  // TODO: Run this from real persisted daily scheduling once Supabase/local persistence is connected.
  const now = params.now ?? new Date();
  const todayKey = params.todayKey ?? getTodayKey(now);
  const yesterdayKey =
    params.yesterdayKey ?? getTodayKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));

  if (params.scores.lastDecayDateKey === todayKey) {
    return {
      scores: params.scores,
      history: params.history,
    };
  }

  const hasAnyScore = progressMetrics.some((metric) => params.scores[metric.key] > 0);

  if (!hasAnyScore && params.history.length === 0) {
    return {
      scores: {
        ...params.scores,
        lastDecayDateKey: todayKey,
      },
      history: params.history,
    };
  }

  const nextScores: UserCategoryScores = {
    ...params.scores,
    updatedAt: now.toISOString(),
    lastDecayDateKey: todayKey,
  };
  const nextHistory = [...params.history];

  progressMetrics.forEach((metric) => {
    const practicedRecently = params.history.some((entry) => {
      const entryDateKey = getTodayKey(new Date(entry.createdAt));
      return (
        entry.category === metric.key &&
        (entry.reason === 'workout_completed' || entry.reason === 'streak_bonus') &&
        (entryDateKey === todayKey || entryDateKey === yesterdayKey)
      );
    });

    if (!practicedRecently && nextScores[metric.key] > 0) {
      nextScores[metric.key] = clampScore(nextScores[metric.key] - 1);
      nextHistory.push({
        id: `history-${now.getTime()}-${metric.key}-decay`,
        category: metric.key,
        changeAmount: -1,
        reason: 'inactivity_decay',
        createdAt: now.toISOString(),
      });
    }
  });

  return {
    scores: nextScores,
    history: nextHistory,
  };
}

export const applyDailyDecay = applyDailyInactivityDecay;

export function applyWorkoutCompletion(params: {
  scores: UserCategoryScores;
  history: ScoreHistoryEntry[];
  workout: Workout;
  completedWorkoutDateKeys: string[];
  cameraBonusPoints?: number;
  todayKey?: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const metricKey = getMetricKeyForWorkout(params.workout);
  const baseIncrease = getWorkoutCompletionPoints(params.workout);
  const requestedIncrease = baseIncrease;
  const allowedIncrease = requestedIncrease;
  const cameraBonusPoints = Math.max(0, Math.min(3, params.cameraBonusPoints ?? 0));

  if (allowedIncrease <= 0 && cameraBonusPoints <= 0) {
    return {
      scores: params.scores,
      history: params.history,
      metricKey,
      pointsAdded: 0,
      cameraBonusAdded: 0,
    };
  }

  const nextScores: UserCategoryScores = {
    ...params.scores,
    [metricKey]: clampScore(params.scores[metricKey] + allowedIncrease + cameraBonusPoints),
    updatedAt: now.toISOString(),
  };
  const nextHistory: ScoreHistoryEntry[] = [...params.history];

  if (allowedIncrease > 0) {
    nextHistory.push({
      id: `history-${now.getTime()}-${metricKey}-workout`,
      category: metricKey,
      changeAmount: Math.min(baseIncrease, allowedIncrease),
      reason: 'workout_completed',
      createdAt: now.toISOString(),
    });
  }

  if (cameraBonusPoints > 0) {
    // TODO: Replace mock camera bonus with on-device MediaPipe pose detection and
    // exercise-specific posture rules after a production privacy review.
    nextHistory.push({
      id: `history-${now.getTime()}-${metricKey}-camera-bonus`,
      category: metricKey,
      changeAmount: cameraBonusPoints,
      reason: 'camera_bonus',
      createdAt: now.toISOString(),
    });
  }

  return {
    scores: nextScores,
    history: nextHistory,
    metricKey,
    pointsAdded: allowedIncrease,
    cameraBonusAdded: cameraBonusPoints,
  };
}
