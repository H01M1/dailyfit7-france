import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type { RewardsState } from '../domain/rewards';

export async function syncRewardsToSupabase(userId: string | undefined, rewards: RewardsState) {
  const state = getSupabaseClientState();

  if (!state.client || !userId || userId.startsWith('local-')) {
    return {
      reason: 'local_only',
      savedRemotely: false,
    } as const;
  }

  const { error } = await state.client.from('users_profile').upsert(
    {
      last_login_bonus_date: rewards.lastLoginBonusDate,
      login_days_count: rewards.loginDaysCount,
      medal_level: rewards.medalLevel,
      total_points: rewards.totalPoints,
      updated_at: new Date().toISOString(),
      user_id: userId,
      welcome_medal_awarded: rewards.welcomeMedalAwarded,
      // TODO before multi-device release: sync shownMedalModals after adding a matching Supabase column.
      // TODO after running supabase/weekly_body_check_rewards.sql: sync opened dates,
      // body check history, and penalty check dates for multi-device consistency.
    },
    { onConflict: 'user_id' },
  );

  if (error) {
    console.log(`[Rewards] Supabase rewards sync skipped: ${error.message}`);
    throw error;
  }

  return {
    reason: 'synced',
    savedRemotely: true,
  } as const;
}
