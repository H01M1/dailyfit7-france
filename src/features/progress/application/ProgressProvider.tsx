import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  TEMP_SCREENSHOT_CATEGORY_POINTS_178,
  TEMP_USE_SCREENSHOT_POINTS_178,
} from '../../../config/developerFeatures';
import { useMockAuth } from '../../auth/application/MockAuthProvider';
import { useRewards } from '../../rewards/application/RewardsProvider';
import type { Workout } from '../../workouts/domain/workout';
import type { ProgressMetricKey, ScoreHistoryEntry, UserCategoryScores } from '../domain/progress';
import type { ScoreHistoryReason } from '../domain/progress';
import {
  applyWorkoutCompletion,
  distributeBonusPointsEvenly,
  getOverallScore,
  getWeeklyTrend,
  initialScores,
  subtractPointsFromHighest,
} from './progressScoring';
import {
  syncCategoryScoresToSupabase,
  syncScoreHistoryToSupabase,
} from '../infrastructure/supabaseProgressSyncService';

export type WorkoutCompletionScoreResult = {
  cameraBonusAdded: number;
  metricKey: ProgressMetricKey;
  pointsAdded: number;
  scores: UserCategoryScores;
  totalPointsAdded: number;
};

type ProgressContextValue = {
  scores: UserCategoryScores;
  scoreHistory: ScoreHistoryEntry[];
  completedWorkoutIds: string[];
  lastCompletedWorkoutId: string | null;
  overallScore: number;
  trend: ReturnType<typeof getWeeklyTrend>;
  recordWorkoutCompletion: (
    workout: Workout,
    completedWorkoutDateKeys: string[],
    cameraBonusPoints?: number,
  ) => WorkoutCompletionScoreResult;
  resetScoresForTesting: () => void;
};

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);
const PROGRESS_STORAGE_KEY = 'dailyfit7.progress.v1';

type PersistedProgressState = {
  completedWorkoutIds?: string[];
  lastCompletedWorkoutId?: string | null;
  scoreHistory?: ScoreHistoryEntry[];
  scores?: Partial<UserCategoryScores>;
};

function parseProgressState(value: string | null): PersistedProgressState {
  if (!value) {
    return {};
  }

  try {
    return JSON.parse(value) as PersistedProgressState;
  } catch {
    return {};
  }
}

function normalizeScores(scores: PersistedProgressState['scores']): UserCategoryScores {
  return {
    ...initialScores,
    ...scores,
    balance: typeof scores?.balance === 'number' ? scores.balance : initialScores.balance,
    breathing: typeof scores?.breathing === 'number' ? scores.breathing : initialScores.breathing,
    cardio: typeof scores?.cardio === 'number' ? scores.cardio : initialScores.cardio,
    core: typeof scores?.core === 'number' ? scores.core : initialScores.core,
    flexibility: typeof scores?.flexibility === 'number' ? scores.flexibility : initialScores.flexibility,
    legs: typeof scores?.legs === 'number' ? scores.legs : initialScores.legs,
    posture: typeof scores?.posture === 'number' ? scores.posture : initialScores.posture,
    updatedAt: typeof scores?.updatedAt === 'string' ? scores.updatedAt : null,
    lastDecayDateKey: typeof scores?.lastDecayDateKey === 'string' ? scores.lastDecayDateKey : null,
  };
}

function getScoreHistoryReasonForAdjustment(reason: string): ScoreHistoryReason {
  if (reason === 'missed_days' || reason === 'no_workout_day' || reason === 'body_check') {
    return reason;
  }

  return 'login_bonus';
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useMockAuth();
  const { lastPointAdjustments } = useRewards();
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);
  const [scores, setScores] = useState<UserCategoryScores>(initialScores);
  const [scoreHistory, setScoreHistory] = useState<ScoreHistoryEntry[]>([]);
  const [completedWorkoutIds, setCompletedWorkoutIds] = useState<string[]>([]);
  const [lastCompletedWorkoutId, setLastCompletedWorkoutId] = useState<string | null>(null);
  const screenshotScores: UserCategoryScores = {
    ...initialScores,
    ...TEMP_SCREENSHOT_CATEGORY_POINTS_178,
    updatedAt: new Date().toISOString(),
  };
  const visibleScores = TEMP_USE_SCREENSHOT_POINTS_178 ? screenshotScores : scores;

  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      const persisted = parseProgressState(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY));

      if (!isMounted) {
        return;
      }

      setScores(normalizeScores(persisted.scores));
      setScoreHistory(Array.isArray(persisted.scoreHistory) ? persisted.scoreHistory : []);
      setCompletedWorkoutIds(
        Array.isArray(persisted.completedWorkoutIds)
          ? persisted.completedWorkoutIds.filter((id): id is string => typeof id === 'string')
          : [],
      );
      setLastCompletedWorkoutId(
        typeof persisted.lastCompletedWorkoutId === 'string' ? persisted.lastCompletedWorkoutId : null,
      );
      setIsProgressLoaded(true);
    }

    void loadProgress().catch((error) => {
      console.log(`[Progress] Local progress load failed: ${error instanceof Error ? error.message : 'unknown error'}`);
      if (isMounted) {
        setIsProgressLoaded(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isProgressLoaded) {
      return;
    }

    const persisted: PersistedProgressState = {
      completedWorkoutIds,
      lastCompletedWorkoutId,
      scoreHistory,
      scores,
    };

    void AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(persisted)).catch((error) => {
      console.log(`[Progress] Local progress save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    });
  }, [completedWorkoutIds, isProgressLoaded, lastCompletedWorkoutId, scoreHistory, scores]);

  useEffect(() => {
    if (!isProgressLoaded || lastPointAdjustments.length === 0) {
      return;
    }

    const now = new Date().toISOString();
    let nextScores: UserCategoryScores = scores;
    let nextHistory: ScoreHistoryEntry[] = [...scoreHistory];
    let hasAppliedChanges = false;

    lastPointAdjustments.forEach((adjustment) => {
      if (adjustment.points === 0) {
        return;
      }

      const historyReason = getScoreHistoryReasonForAdjustment(adjustment.reason);
      const alreadyApplied = nextHistory.some(
        (entry) =>
          entry.reason === historyReason &&
          entry.createdAt.startsWith(adjustment.dateKey) &&
          entry.id.includes(`-${adjustment.reason}-`),
      );

      if (alreadyApplied) {
        return;
      }

      const createdAt = `${adjustment.dateKey}T12:00:00.000Z`;
      const pointDistribution =
        adjustment.points > 0
          ? distributeBonusPointsEvenly({ points: adjustment.points, scores: nextScores })
          : subtractPointsFromHighest({ points: Math.abs(adjustment.points), scores: nextScores });

      if (pointDistribution.changes.length === 0) {
        return;
      }

      nextScores = { ...pointDistribution.scores, updatedAt: now };
      hasAppliedChanges = true;

      pointDistribution.changes.forEach((change) => {
        nextHistory = [
          ...nextHistory,
          {
            id: `history-${adjustment.dateKey}-${adjustment.reason}-${change.metricKey}`,
            category: change.metricKey,
            changeAmount: change.points,
            reason: historyReason,
            createdAt,
          },
        ];

        void syncScoreHistoryToSupabase({
          category: change.metricKey,
          changeAmount: change.points,
          createdAt,
          reason: historyReason,
          userId: user?.id,
        }).catch(() => {
          // Local progress remains available. Sync can be retried after another score update.
        });
      });
    });

    if (!hasAppliedChanges) {
      return;
    }

    setScores(nextScores);
    setScoreHistory(nextHistory);

    void syncCategoryScoresToSupabase(user?.id, nextScores).catch(() => {
      // Local progress remains available. Sync can be retried after another score update.
    });
  }, [isProgressLoaded, lastPointAdjustments, scoreHistory, scores, user?.id]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      scores: visibleScores,
      scoreHistory,
      completedWorkoutIds,
      lastCompletedWorkoutId,
      overallScore: getOverallScore(visibleScores),
      trend: getWeeklyTrend(scoreHistory),
      recordWorkoutCompletion: (workout, completedWorkoutDateKeys, cameraBonusPoints = 0) => {
        const result = applyWorkoutCompletion({
          scores,
          history: scoreHistory,
          workout,
          completedWorkoutDateKeys,
          cameraBonusPoints,
        });
        setScores(result.scores);
        setScoreHistory(result.history);
        setCompletedWorkoutIds((current) =>
          current.includes(workout.id) ? current : [...current, workout.id],
        );
        setLastCompletedWorkoutId(workout.id);
        return {
          cameraBonusAdded: result.cameraBonusAdded,
          metricKey: result.metricKey,
          pointsAdded: result.pointsAdded,
          scores: result.scores,
          totalPointsAdded: result.pointsAdded + result.cameraBonusAdded,
        };
      },
      resetScoresForTesting: () => {
        setScores(initialScores);
        setScoreHistory([]);
        setCompletedWorkoutIds([]);
        setLastCompletedWorkoutId(null);
      },
    }),
    [completedWorkoutIds, lastCompletedWorkoutId, scoreHistory, scores, visibleScores],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);

  if (!context) {
    throw new Error('useProgress must be used within ProgressProvider');
  }

  return context;
}
