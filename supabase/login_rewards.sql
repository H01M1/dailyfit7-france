-- DailyFit7 login rewards migration draft
-- Run this in Supabase before enabling remote rewards sync in production.

alter table public.users_profile
  add column if not exists total_points integer not null default 0 check (total_points >= 0),
  add column if not exists login_days_count integer not null default 0 check (login_days_count >= 0),
  add column if not exists last_login_bonus_date date null,
  add column if not exists medal_level integer not null default 0 check (medal_level between 0 and 10),
  add column if not exists welcome_medal_awarded boolean not null default false;

comment on column public.users_profile.total_points is
  'Combined local app points from workout completions and login bonuses.';
comment on column public.users_profile.login_days_count is
  'Count of local dates where a login bonus was awarded.';
comment on column public.users_profile.last_login_bonus_date is
  'Local YYYY-MM-DD date of the last login bonus award.';
comment on column public.users_profile.medal_level is
  'Simple medal level from 0 to 10, awarded every 50 total points.';
comment on column public.users_profile.welcome_medal_awarded is
  'One-time first Home view medal, separate from point-based medal tiers.';

-- RLS:
-- Existing users_profile policies should continue to apply:
-- users can select, insert, and update only rows where auth.uid() = user_id.
