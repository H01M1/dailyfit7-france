import type { Locale } from '../../../i18n/translations';
import type { UserProfile } from '../../profile/domain/profile';
import { progressMetrics, type ProgressMetricKey, type ScoreHistoryEntry, type UserCategoryScores } from '../domain/progress';
import { getMetricLabel } from '../application/progressScoring';

export type WeeklyTrendDay = {
  label: string;
  value: number;
};

export type ProgressInsights = {
  activeDaysThisWeek: number;
  completedSessionsCount: number;
  currentStreak: number;
  emptyStateMessage: string | null;
  lastCompletedSessionLabel: string;
  mostImprovedCategory: ProgressMetricKey | null;
  overallScore: number;
  shortRecommendation: string;
  strongestCategory: ProgressMetricKey;
  weakestCategory: ProgressMetricKey;
  weeklySummary: WeeklyTrendDay[];
};

type ProgressInsightsInput = {
  completedWorkoutIds: string[];
  history: ScoreHistoryEntry[];
  locale: Locale;
  overallScore: number;
  profile?: UserProfile | null;
  scores: UserCategoryScores;
};

const weekLabels: Record<Locale, string[]> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  ja: ['月', '火', '水', '木', '金', '土', '日'],
};

function getWorkoutEntries(history: ScoreHistoryEntry[]) {
  return history.filter((entry) => entry.reason === 'workout_completed');
}

export function getActiveDateKeys(history: ScoreHistoryEntry[]) {
  return Array.from(new Set(getWorkoutEntries(history).map((entry) => entry.createdAt.slice(0, 10)))).sort();
}

export function getCurrentStreak(history: ScoreHistoryEntry[]) {
  const activeDates = new Set(getActiveDateKeys(history));
  let streak = 0;
  const currentDate = new Date();

  while (activeDates.has(currentDate.toISOString().slice(0, 10))) {
    streak += 1;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
}

function getActiveDaysThisWeek(history: ScoreHistoryEntry[]) {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = startOfWeek.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  startOfWeek.setDate(startOfWeek.getDate() + mondayOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  return getActiveDateKeys(history).filter((dateKey) => new Date(`${dateKey}T00:00:00`) >= startOfWeek).length;
}

function getMetricExtremes(scores: UserCategoryScores) {
  const sorted = [...progressMetrics].sort((left, right) => scores[left.key] - scores[right.key]);
  return {
    weakest: sorted[0].key,
    strongest: sorted[sorted.length - 1].key,
  };
}

function getMostImprovedCategory(history: ScoreHistoryEntry[]) {
  const totals = new Map<ProgressMetricKey, number>();

  getWorkoutEntries(history).forEach((entry) => {
    totals.set(entry.category, (totals.get(entry.category) ?? 0) + entry.changeAmount);
  });

  return Array.from(totals.entries()).sort((left, right) => right[1] - left[1])[0]?.[0] ?? null;
}

function getWeeklySummary(history: ScoreHistoryEntry[], locale: Locale): WeeklyTrendDay[] {
  const labels = weekLabels[locale];
  const today = new Date();
  const startOfWeek = new Date(today);
  const day = startOfWeek.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  startOfWeek.setDate(startOfWeek.getDate() + mondayOffset);
  startOfWeek.setHours(0, 0, 0, 0);

  return labels.map((label, index) => {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + index);
    const dateKey = date.toISOString().slice(0, 10);
    const value = getWorkoutEntries(history).filter((entry) => entry.createdAt.slice(0, 10) === dateKey).length;

    return { label, value };
  });
}

function getEmptyStateMessage(locale: Locale) {
  if (locale === 'fr') return 'Commencez une séance pour voir vos progrès.';
  if (locale === 'ja') return '運動を完了すると進捗が表示されます。';
  return 'Complete a session to see your progress.';
}

function getShortRecommendation(weakestCategory: ProgressMetricKey, locale: Locale, profile?: UserProfile | null) {
  if (profile?.comfortLevel === 'veryGentle') {
    if (locale === 'fr') return 'Une séance de 3 minutes suffit pour progresser.';
    if (locale === 'ja') return '3分の運動でも十分に進めます。';
    return 'One 3-minute session is enough to make progress.';
  }

  const categoryLabel = getMetricLabel(weakestCategory, locale);
  if (locale === 'fr') return `Travaillez doucement ${categoryLabel.toLowerCase()} cette semaine.`;
  if (locale === 'ja') return `今週は${categoryLabel}をやさしく鍛えましょう。`;
  return `Gently work on ${categoryLabel.toLowerCase()} this week.`;
}

function getLastCompletedSessionLabel(history: ScoreHistoryEntry[], locale: Locale) {
  const lastEntry = getWorkoutEntries(history).slice(-1)[0];

  if (!lastEntry) {
    if (locale === 'fr') return 'Aucune séance';
    if (locale === 'ja') return 'まだありません';
    return 'None yet';
  }

  const date = new Date(lastEntry.createdAt);
  return date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : locale === 'ja' ? 'ja-JP' : 'en-US', {
    day: 'numeric',
    month: 'short',
  });
}

export function getProgressInsights(input: ProgressInsightsInput): ProgressInsights {
  const { completedWorkoutIds, history, locale, overallScore, profile, scores } = input;
  const extremes = getMetricExtremes(scores);
  const completedSessionsCount = getWorkoutEntries(history).length || completedWorkoutIds.length;
  const hasAnyScore = overallScore > 0;

  return {
    activeDaysThisWeek: getActiveDaysThisWeek(history),
    completedSessionsCount,
    currentStreak: getCurrentStreak(history),
    emptyStateMessage: hasAnyScore ? null : getEmptyStateMessage(locale),
    lastCompletedSessionLabel: getLastCompletedSessionLabel(history, locale),
    mostImprovedCategory: getMostImprovedCategory(history),
    overallScore,
    shortRecommendation: getShortRecommendation(extremes.weakest, locale, profile),
    strongestCategory: extremes.strongest,
    weakestCategory: extremes.weakest,
    weeklySummary: getWeeklySummary(history, locale),
  };
}
