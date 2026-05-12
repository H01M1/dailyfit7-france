import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type { FeedbackSubmission } from '../domain/feedback';

export async function submitFeedbackToSupabase(submission: FeedbackSubmission) {
  const state = getSupabaseClientState();

  if (!state.client) {
    return {
      reason: 'local_only',
      savedRemotely: false,
    } as const;
  }

  const { error } = await state.client.from('feedback_submissions').insert({
    app_version: submission.appVersion ?? null,
    consent_to_contact: submission.consentToContact,
    created_at: submission.createdAt,
    device_info: submission.deviceInfo ?? null,
    email: submission.email ?? null,
    language: submission.language,
    message: submission.message,
    status: submission.status,
    type: submission.type,
    user_id: submission.userId ?? null,
  });

  if (error) {
    console.log(`[Feedback] Supabase feedback sync skipped: ${error.message}`);
    throw error;
  }

  return {
    reason: 'synced',
    savedRemotely: true,
  } as const;
}
