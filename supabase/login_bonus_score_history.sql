-- Allow login bonus category point history.
-- Run this on an existing Supabase project before enabling login_bonus score_history sync.

alter table public.score_history
  drop constraint if exists score_history_reason_check;

alter table public.score_history
  add constraint score_history_reason_check
  check (reason in ('workout_completed', 'streak_bonus', 'login_bonus', 'missed_days', 'no_workout_day', 'body_check', 'inactivity_decay'));
