import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type { ProgressMetricKey, ScoreHistoryReason, UserCategoryScores } from '../domain/progress';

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

export async function syncCategoryScoresToSupabase(userId: string | undefined, scores: UserCategoryScores) {
  const state = getSupabaseClientState();

  if (!state.client || !userId || userId.startsWith('local-')) {
    return { reason: 'local_only', savedRemotely: false } as const;
  }

  const { error } = await state.client
    .from('user_category_scores')
    .upsert(toScoreRow(userId, scores), { onConflict: 'user_id' });

  if (error) {
    console.log(`[ProgressSync] category score save failed: ${error.message}`);
    throw error;
  }

  return { reason: 'synced', savedRemotely: true } as const;
}

export async function syncScoreHistoryToSupabase(params: {
  category: ProgressMetricKey;
  changeAmount: number;
  createdAt: string;
  reason: ScoreHistoryReason;
  userId: string | undefined;
}) {
  const state = getSupabaseClientState();

  if (!state.client || !params.userId || params.userId.startsWith('local-')) {
    return { reason: 'local_only', savedRemotely: false } as const;
  }

  const { error } = await state.client.from('score_history').insert({
    category: params.category,
    change_amount: params.changeAmount,
    created_at: params.createdAt,
    reason: params.reason,
    user_id: params.userId,
  });

  if (error) {
    console.log(`[ProgressSync] score history save failed: ${error.message}`);
    throw error;
  }

  return { reason: 'synced', savedRemotely: true } as const;
}
