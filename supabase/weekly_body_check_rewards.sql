-- Draft migration for Weekly Body Check and app-open point adjustment state.
-- The app works locally without this migration. Run it before syncing these fields to Supabase.

alter table public.users_profile
  add column if not exists last_app_open_date date null,
  add column if not exists last_absence_penalty_checked_date date null,
  add column if not exists last_no_workout_penalty_checked_date date null,
  add column if not exists last_body_check_date date null,
  add column if not exists previous_bmi numeric null,
  add column if not exists latest_bmi numeric null,
  add column if not exists opened_dates jsonb not null default '[]'::jsonb,
  add column if not exists completed_workout_dates jsonb not null default '[]'::jsonb,
  add column if not exists body_check_history jsonb not null default '[]'::jsonb;

comment on column public.users_profile.previous_bmi is 'Previous BMI estimate for Weekly Body Check. General wellness reference only.';
comment on column public.users_profile.latest_bmi is 'Latest BMI estimate for Weekly Body Check. General wellness reference only.';
comment on column public.users_profile.body_check_history is 'Local-style Weekly Body Check history. Do not store images or medical notes here.';
