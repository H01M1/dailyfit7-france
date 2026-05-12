import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type { ProgressMetricKey, UserCategoryScores } from '../../progress/domain/progress';
import type { Workout } from '../domain/workout';

type WorkoutSyncParams = {
  completedAt: string;
  durationSeconds: number;
  metricKey: ProgressMetricKey;
  points: number;
  scores: UserCategoryScores;
  userId: string | undefined;
  workout: Workout;
};

function toScoreRow(userId: string, scores: UserCategoryScores) {
  return {
    balance_score: scores.balance,
    breathing_score: scores.breathing,
    cardio_score: scores.cardio,
    core_score: scores.core,
    flexibility_score: scores.flexibility,
    legs_score: scores.legs,
    posture_score: scores.posture,
    updated_at: scores.updatedAt ?? new Date().toISOString(),
    user_id: userId,
  };
}

export async function syncWorkoutCompletionToSupabase(params: WorkoutSyncParams) {
  const state = getSupabaseClientState();

  if (!state.client || !params.userId || params.userId.startsWith('local-')) {
    return {
      savedRemotely: false,
      reason: 'local_only',
    } as const;
  }

  const sessionInsert = {
    completed_at: params.completedAt,
    duration_seconds: params.durationSeconds,
    local_workout_id: params.workout.id,
    points: params.points,
    source: 'app',
    user_id: params.userId,
  };

  const { error: sessionError } = await state.client
    .from('workout_sessions')
    .insert(sessionInsert);

  if (sessionError) {
    console.log(`[WorkoutSync] workout session save failed: ${sessionError.message}`);
    throw sessionError;
  }

  const { error: scoresError } = await state.client
    .from('user_category_scores')
    .upsert(toScoreRow(params.userId, params.scores), { onConflict: 'user_id' });

  if (scoresError) {
    console.log(`[WorkoutSync] category score save failed: ${scoresError.message}`);
    throw scoresError;
  }

  const { error: historyError } = await state.client.from('score_history').insert({
    category: params.metricKey,
    change_amount: params.points,
    created_at: params.completedAt,
    reason: 'workout_completed',
    user_id: params.userId,
  });

  if (historyError) {
    console.log(`[WorkoutSync] score history save failed: ${historyError.message}`);
    throw historyError;
  }

  return {
    savedRemotely: true,
    reason: 'synced',
  } as const;
}
