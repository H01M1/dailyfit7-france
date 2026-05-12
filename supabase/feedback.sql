-- DailyFit7 feedback storage.
-- The app inserts here when Supabase is configured, with local fallback on failure.

create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  type text not null,
  message text not null,
  email text null,
  consent_to_contact boolean not null default false,
  language text null,
  app_version text null,
  device_info text null,
  status text not null default 'new',
  created_at timestamp with time zone not null default now(),
  constraint feedback_submissions_status_check check (status in ('new', 'reviewed', 'resolved')),
  constraint feedback_submissions_type_check check (type in ('suggestion', 'technicalIssue', 'usabilityDifficulty', 'other'))
);

alter table public.feedback_submissions enable row level security;

-- Future RLS policy notes:
-- 1. Authenticated users can insert their own feedback with auth.uid() = user_id.
-- 2. Anonymous inserts may be allowed if the app supports feedback before sign-in.
-- 3. Admin/service roles can read and update all feedback.
-- 4. Users should not read feedback submitted by other users.
-- 5. Users should not update status; status is for internal review workflow.
