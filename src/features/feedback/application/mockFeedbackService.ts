import type { FeedbackSubmission } from '../domain/feedback';

const localFeedbackSubmissions: FeedbackSubmission[] = [];

export function submitFeedbackLocally(submission: FeedbackSubmission) {
  localFeedbackSubmissions.push(submission);
  return submission;
}

export function getLocalFeedbackSubmissions() {
  return [...localFeedbackSubmissions];
}
