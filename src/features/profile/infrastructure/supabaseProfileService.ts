import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type {
  PreferredDailyTime,
  ProfileComfortLevel,
  ProfileGoal,
  ProfileMobilityLevel,
  ProfileSex,
  UserProfile,
} from '../domain/profile';

type UsersProfileRow = {
  age: number | null;
  comfort_level: ProfileComfortLevel | null;
  goal: ProfileGoal | null;
  height_cm: number | null;
  mobility_level: ProfileMobilityLevel | null;
  preferred_daily_time: PreferredDailyTime | null;
  sex: ProfileSex | null;
  weight: number | null;
};

type CompleteUsersProfileRow = UsersProfileRow & {
  comfort_level: ProfileComfortLevel;
  goal: ProfileGoal;
  mobility_level: ProfileMobilityLevel;
  preferred_daily_time: PreferredDailyTime;
  sex: ProfileSex;
};

function isCompleteProfile(row: UsersProfileRow): row is CompleteUsersProfileRow {
  return Boolean(
    row.sex &&
      row.goal &&
      row.comfort_level &&
      row.mobility_level &&
      row.preferred_daily_time,
  );
}

function toUserProfile(row: UsersProfileRow): UserProfile | null {
  if (!isCompleteProfile(row)) {
    return null;
  }

  return {
    age: row.age,
    comfortLevel: row.comfort_level,
    goal: row.goal,
    heightCm: row.height_cm,
    mobilityLevel: row.mobility_level,
    preferredDailyTime: row.preferred_daily_time,
    sex: row.sex,
    weightKg: row.weight === null ? null : Math.round(Number(row.weight)),
  };
}

function toUsersProfileUpsert(userId: string, profile: UserProfile) {
  return {
    age: profile.age,
    comfort_level: profile.comfortLevel,
    country: 'FR',
    goal: profile.goal,
    height_cm: profile.heightCm,
    mobility_level: profile.mobilityLevel,
    preferred_daily_time: profile.preferredDailyTime,
    sex: profile.sex,
    updated_at: new Date().toISOString(),
    user_id: userId,
    weight: profile.weightKg,
  };
}

export async function loadUserProfileFromSupabase(userId: string): Promise<UserProfile | null> {
  const state = getSupabaseClientState();

  if (!state.client) {
    return null;
  }

  const { data, error } = await state.client
    .from('users_profile')
    .select(
      'age, sex, weight, height_cm, goal, comfort_level, mobility_level, preferred_daily_time',
    )
    .eq('user_id', userId)
    .maybeSingle<UsersProfileRow>();

  if (error) {
    console.log(`[Profile] Supabase profile load failed: ${error.message}`);
    throw error;
  }

  return data ? toUserProfile(data) : null;
}

export async function upsertUserProfileToSupabase(userId: string, profile: UserProfile) {
  const state = getSupabaseClientState();

  if (!state.client) {
    return {
      savedRemotely: false,
    } as const;
  }

  const { error } = await state.client
    .from('users_profile')
    .upsert(toUsersProfileUpsert(userId, profile), { onConflict: 'user_id' });

  if (error) {
    console.log(`[Profile] Supabase profile save failed: ${error.message}`);
    throw error;
  }

  return {
    savedRemotely: true,
  } as const;
}
