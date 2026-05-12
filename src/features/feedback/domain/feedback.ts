import type { Locale } from '../../../i18n/translations';

export type FeedbackType = 'suggestion' | 'technicalIssue' | 'usabilityDifficulty' | 'other';

export type FeedbackStatus = 'new' | 'reviewed' | 'resolved';

export type FeedbackSubmission = {
  appVersion?: string;
  consentToContact: boolean;
  createdAt: string;
  deviceInfo?: string;
  email?: string;
  id: string;
  language: Locale;
  message: string;
  status: FeedbackStatus;
  type: FeedbackType;
  userId?: string;
};
