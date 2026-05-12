-- DailyFit7 France Supabase schema
-- Run this later in a real Supabase project. Do not run it until auth, seed import,
-- and production access patterns have been reviewed.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users_profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  country text not null default 'FR',
  language text not null default 'fr' check (language in ('fr', 'en')),
  age integer null check (age is null or age between 18 and 110),
  sex text null check (sex in ('female', 'male', 'other', 'preferNot')),
  weight numeric(5, 2) null check (weight is null or (weight >= 30 and weight <= 250)),
  height_cm integer null check (height_cm is null or height_cm between 100 and 230),
  goal text null check (goal in ('weightLoss', 'strength', 'generalHealth', 'flexibility', 'balance')),
  comfort_level text null check (comfort_level in ('veryGentle', 'gentle', 'moderate')),
  mobility_level text null check (mobility_level in ('mostlySeated', 'standingWithChair', 'standingNoSupport')),
  preferred_daily_time text null check (preferred_daily_time in ('morning', 'afternoon', 'evening', 'noPreference')),
  total_points integer not null default 0 check (total_points >= 0),
  login_days_count integer not null default 0 check (login_days_count >= 0),
  last_login_bonus_date date null,
  medal_level integer not null default 0 check (medal_level between 0 and 10),
  welcome_medal_awarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.users_profile.weight is 'User weight in kilograms.';
comment on column public.users_profile.height_cm is 'User height in centimeters.';
comment on column public.users_profile.total_points is 'Combined local app points from workout completions and login bonuses.';
comment on column public.users_profile.login_days_count is 'Count of local dates where a login bonus was awarded.';
comment on column public.users_profile.last_login_bonus_date is 'Local YYYY-MM-DD date of the last login bonus award.';
comment on column public.users_profile.medal_level is 'Simple medal level from 0 to 10, awarded every 50 total points.';
comment on column public.users_profile.welcome_medal_awarded is 'One-time first Home view medal, separate from point-based medal tiers.';

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  country text not null default 'FR',
  category text not null check (
    category in (
      'postureSupport',
      'legStrength',
      'balance',
      'flexibility',
      'breathingRelaxation',
      'coreStability',
      'lightCardio'
    )
  ),
  difficulty text not null check (difficulty in ('beginner', 'intermediate')),
  duration_minutes integer not null default 3 check (duration_minutes = 3),
  title_fr text not null,
  title_en text not null,
  description_fr text not null,
  description_en text not null,
  safety_note_fr text not null,
  safety_note_en text not null,
  is_pro boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  order_index integer not null check (order_index > 0),
  name_fr text not null,
  name_en text not null,
  instruction_fr text not null,
  instruction_en text not null,
  duration_seconds integer not null check (duration_seconds > 0),
  rest_seconds integer not null default 0 check (rest_seconds >= 0),
  count_cue text not null,
  unique (workout_id, order_index)
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id uuid null references public.workouts(id) on delete restrict,
  local_workout_id text null,
  completed_at timestamptz not null default now(),
  duration_seconds integer not null check (duration_seconds > 0),
  points integer not null default 0 check (points >= 0),
  source text not null default 'app' check (source in ('app', 'import', 'admin')),
  created_at timestamptz not null default now(),
  check (workout_id is not null or local_workout_id is not null)
);

create table if not exists public.user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (
    consent_type in ('gdpr', 'ads', 'medical_disclaimer', 'terms', 'privacy')
  ),
  status text not null check (status in ('granted', 'declined', 'withdrawn')),
  version text not null,
  country text not null default 'FR',
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  revenuecat_customer_id text,
  entitlement text not null default 'pro',
  status text not null check (
    status in ('active', 'inactive', 'trialing', 'expired', 'cancelled', 'billing_issue')
  ),
  product_id text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_category_scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  posture_score integer not null default 0 check (posture_score between 0 and 100),
  legs_score integer not null default 0 check (legs_score between 0 and 100),
  balance_score integer not null default 0 check (balance_score between 0 and 100),
  flexibility_score integer not null default 0 check (flexibility_score between 0 and 100),
  breathing_score integer not null default 0 check (breathing_score between 0 and 100),
  core_score integer not null default 0 check (core_score between 0 and 100),
  cardio_score integer not null default 0 check (cardio_score between 0 and 100),
  updated_at timestamptz not null default now()
);

create table if not exists public.score_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (
    category in ('posture', 'legs', 'balance', 'flexibility', 'breathing', 'core', 'cardio')
  ),
  change_amount integer not null,
  reason text not null check (
    reason in ('workout_completed', 'streak_bonus', 'login_bonus', 'missed_days', 'no_workout_day', 'body_check', 'inactivity_decay')
  ),
  created_at timestamptz not null default now()
);

create index if not exists users_profile_user_id_idx on public.users_profile(user_id);
create index if not exists workouts_country_category_idx on public.workouts(country, category);
create index if not exists workout_exercises_workout_id_idx on public.workout_exercises(workout_id);
create index if not exists workout_sessions_user_id_completed_at_idx
  on public.workout_sessions(user_id, completed_at desc);
create index if not exists workout_sessions_user_id_local_workout_id_idx
  on public.workout_sessions(user_id, local_workout_id);
create index if not exists user_consents_user_id_type_idx
  on public.user_consents(user_id, consent_type);
create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);
create index if not exists score_history_user_id_created_at_idx
  on public.score_history(user_id, created_at desc);

drop trigger if exists set_users_profile_updated_at on public.users_profile;
create trigger set_users_profile_updated_at
before update on public.users_profile
for each row execute function public.set_updated_at();

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

alter table public.users_profile enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.user_consents enable row level security;
alter table public.subscriptions enable row level security;
alter table public.user_category_scores enable row level security;
alter table public.score_history enable row level security;

-- RLS policy notes:
-- 1. User-owned tables are limited to auth.uid() = user_id.
-- 2. Workouts and workout exercises are publicly readable app content.
-- 3. Writes to public workout catalog tables should be handled by trusted admin tooling.
-- 4. RevenueCat webhook updates should use a secure server-side role, not the mobile app.

drop policy if exists "Users can read own profile" on public.users_profile;
create policy "Users can read own profile"
on public.users_profile for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own profile" on public.users_profile;
create policy "Users can insert own profile"
on public.users_profile for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.users_profile;
create policy "Users can update own profile"
on public.users_profile for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Workouts are publicly readable" on public.workouts;
create policy "Workouts are publicly readable"
on public.workouts for select
using (true);

drop policy if exists "Workout exercises are publicly readable" on public.workout_exercises;
create policy "Workout exercises are publicly readable"
on public.workout_exercises for select
using (
  exists (
    select 1
    from public.workouts
    where workouts.id = workout_exercises.workout_id
  )
);

drop policy if exists "Users can read own sessions" on public.workout_sessions;
create policy "Users can read own sessions"
on public.workout_sessions for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own sessions" on public.workout_sessions;
create policy "Users can insert own sessions"
on public.workout_sessions for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can read own consents" on public.user_consents;
create policy "Users can read own consents"
on public.user_consents for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own consents" on public.user_consents;
create policy "Users can insert own consents"
on public.user_consents for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can read own subscription" on public.subscriptions;
create policy "Users can read own subscription"
on public.subscriptions for select
using (auth.uid() = user_id);

drop policy if exists "Users can read own category scores" on public.user_category_scores;
create policy "Users can read own category scores"
on public.user_category_scores for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own category scores" on public.user_category_scores;
create policy "Users can insert own category scores"
on public.user_category_scores for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update own category scores" on public.user_category_scores;
create policy "Users can update own category scores"
on public.user_category_scores for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can read own score history" on public.score_history;
create policy "Users can read own score history"
on public.score_history for select
using (auth.uid() = user_id);

drop policy if exists "Users can insert own score history" on public.score_history;
create policy "Users can insert own score history"
on public.score_history for insert
with check (auth.uid() = user_id);

-- Placeholder only: client-side subscription inserts/updates are intentionally not allowed.
-- Later, RevenueCat webhooks should update this table through a server-side endpoint.
