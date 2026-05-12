import type { Locale } from '../../../i18n/translations';
import { getMetricLabel } from '../application/progressScoring';
import { progressMetrics, type ProgressMetricKey, type ScoreHistoryEntry, type UserCategoryScores } from '../domain/progress';

export type ChartBucket = {
  label: string;
  points: number;
  workouts: number;
};

export type WeeklyAdvice = {
  hasEnoughData: boolean;
  message: string;
  mostActiveCategory: ProgressMetricKey | null;
  recommendedCategory: ProgressMetricKey | null;
};

const dayMs = 24 * 60 * 60 * 1000;

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getEntriesForDate(history: ScoreHistoryEntry[], dateKey: string) {
  return history.filter((entry) => entry.createdAt.startsWith(dateKey));
}

function sumPoints(entries: ScoreHistoryEntry[]) {
  return entries.reduce((sum, entry) => sum + entry.changeAmount, 0);
}

function countWorkoutEntries(entries: ScoreHistoryEntry[]) {
  return entries.filter((entry) => entry.reason === 'workout_completed').length;
}

function shortDateLabel(date: Date, locale: Locale) {
  return date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : locale === 'ja' ? 'ja-JP' : 'en-US', {
    day: 'numeric',
    month: 'short',
  });
}

export function buildWeeklyBuckets(history: ScoreHistoryEntry[], locale: Locale): ChartBucket[] {
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getTime() - (6 - index) * dayMs);
    const dateKey = localDateKey(date);
    const entries = getEntriesForDate(history, dateKey);

    return {
      label: shortDateLabel(date, locale),
      points: sumPoints(entries),
      workouts: countWorkoutEntries(entries),
    };
  });
}

export function buildMonthlyBuckets(history: ScoreHistoryEntry[], locale: Locale): ChartBucket[] {
  const today = new Date();

  return Array.from({ length: 4 }, (_, index) => {
    const startOffset = 29 - index * 7;
    const endOffset = Math.max(0, startOffset - 6);
    const entries: ScoreHistoryEntry[] = [];
    const startDate = new Date(today.getTime() - startOffset * dayMs);

    for (let offset = startOffset; offset >= endOffset; offset -= 1) {
      const dateKey = localDateKey(new Date(today.getTime() - offset * dayMs));
      entries.push(...getEntriesForDate(history, dateKey));
    }

    return {
      label: shortDateLabel(startDate, locale),
      points: sumPoints(entries),
      workouts: countWorkoutEntries(entries),
    };
  });
}

export function buildYearlyBuckets(history: ScoreHistoryEntry[], locale: Locale): ChartBucket[] {
  const today = new Date();

  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (11 - index), 1);
    const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entries = history.filter((entry) => entry.createdAt.startsWith(yearMonth));

    return {
      label: date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : locale === 'ja' ? 'ja-JP' : 'en-US', {
        month: 'short',
      }),
      points: sumPoints(entries),
      workouts: countWorkoutEntries(entries),
    };
  });
}

function getPastSevenDayEntries(history: ScoreHistoryEntry[]) {
  const today = new Date();
  const earliest = new Date(today.getTime() - 6 * dayMs);
  earliest.setHours(0, 0, 0, 0);

  return history.filter((entry) => new Date(entry.createdAt) >= earliest);
}

function getMostActiveCategory(entries: ScoreHistoryEntry[]) {
  const totals = new Map<ProgressMetricKey, number>();

  entries.forEach((entry) => {
    if (entry.changeAmount > 0) {
      totals.set(entry.category, (totals.get(entry.category) ?? 0) + entry.changeAmount);
    }
  });

  return [...progressMetrics]
    .map((metric, index) => ({ index, key: metric.key, value: totals.get(metric.key) ?? 0 }))
    .sort((left, right) => {
      const difference = right.value - left.value;
      return difference === 0 ? left.index - right.index : difference;
    })[0];
}

function getLeastActiveCategory(entries: ScoreHistoryEntry[], scores: UserCategoryScores) {
  const totals = new Map<ProgressMetricKey, number>();

  entries.forEach((entry) => {
    if (entry.changeAmount > 0) {
      totals.set(entry.category, (totals.get(entry.category) ?? 0) + entry.changeAmount);
    }
  });

  const hasWeeklyCategoryPoints = [...totals.values()].some((value) => value > 0);
  const source = hasWeeklyCategoryPoints ? totals : null;

  return [...progressMetrics]
    .map((metric, index) => ({
      index,
      key: metric.key,
      value: source ? source.get(metric.key) ?? 0 : scores[metric.key],
    }))
    .sort((left, right) => {
      const difference = left.value - right.value;
      return difference === 0 ? left.index - right.index : difference;
    })[0].key;
}

export function getWeeklyAdvice(params: {
  history: ScoreHistoryEntry[];
  locale: Locale;
  scores: UserCategoryScores;
}): WeeklyAdvice {
  const entries = getPastSevenDayEntries(params.history);
  const workoutCount = entries.filter((entry) => entry.reason === 'workout_completed').length;

  if (workoutCount < 2) {
    return {
      hasEnoughData: false,
      message:
        params.locale === 'fr'
          ? 'Pas encore assez de données. Terminez quelques séances douces pour voir un conseil hebdomadaire.'
          : params.locale === 'ja'
            ? 'まだデータが少なめです。やさしい運動をいくつか完了すると週間アドバイスが表示されます。'
            : 'Not enough data yet. Complete a few gentle sessions to see weekly advice.',
      mostActiveCategory: null,
      recommendedCategory: null,
    };
  }

  const mostActive = getMostActiveCategory(entries);
  const recommendedCategory = getLeastActiveCategory(entries, params.scores);
  const mostActiveLabel = getMetricLabel(mostActive.key, params.locale);
  const recommendedLabel = getMetricLabel(recommendedCategory, params.locale);

  return {
    hasEnoughData: true,
    message:
      params.locale === 'fr'
        ? `Cette semaine, vous avez surtout travaillé ${mostActiveLabel.toLowerCase()}. La semaine prochaine, essayez d’ajouter un peu plus de ${recommendedLabel.toLowerCase()}. Continuez en douceur.`
        : params.locale === 'ja'
          ? `今週は ${mostActiveLabel} を一番頑張りました。来週は ${recommendedLabel} を少し増やしてみましょう。無理せず続けましょう。`
          : `This week, you focused most on ${mostActiveLabel}. Next week, try adding a little more ${recommendedLabel}. Keep going gently.`,
    mostActiveCategory: mostActive.key,
    recommendedCategory,
  };
}
