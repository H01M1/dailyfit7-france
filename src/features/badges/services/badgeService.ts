import type { Locale } from '../../../i18n/translations';
import type { ProgressInsights } from '../../progress/services/progressInsights';
import type { UserCategoryScores } from '../../progress/domain/progress';

export type BadgeConditionType =
  | 'firstSession'
  | 'threeActiveDays'
  | 'gentleRoutine'
  | 'balanceImproving'
  | 'mindfulPosture'
  | 'calmBreathing';

export type UserBadge = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  conditionType: BadgeConditionType;
};

type BadgeDefinition = {
  conditionType: BadgeConditionType;
  description: Record<Locale, string>;
  icon: string;
  id: string;
  title: Record<Locale, string>;
};

const badgeDefinitions: BadgeDefinition[] = [
  {
    conditionType: 'firstSession',
    description: {
      fr: 'Vous avez terminé votre première séance.',
      en: 'You completed your first session.',
      ja: '最初の運動を完了しました。',
    },
    icon: '✓',
    id: 'first_session',
    title: { fr: 'Première séance', en: 'First session', ja: '初めての運動' },
  },
  {
    conditionType: 'threeActiveDays',
    description: {
      fr: 'Vous avez bougé pendant 3 jours.',
      en: 'You moved for 3 days.',
      ja: '3日間体を動かしました。',
    },
    icon: '⭐',
    id: 'three_active_days',
    title: { fr: '3 jours actifs', en: '3 active days', ja: '3日アクティブ' },
  },
  {
    conditionType: 'gentleRoutine',
    description: {
      fr: 'Vous gardez une routine régulière.',
      en: 'You are keeping a regular routine.',
      ja: '定期的な習慣ができています。',
    },
    icon: '↻',
    id: 'gentle_routine',
    title: { fr: 'Routine douce', en: 'Gentle routine', ja: 'やさしい習慣' },
  },
  {
    conditionType: 'balanceImproving',
    description: {
      fr: 'Votre équilibre DailyFit7 progresse.',
      en: 'Your DailyFit7 balance is improving.',
      ja: 'DailyFit7バランスが伸びています。',
    },
    icon: '◆',
    id: 'balance_improving',
    title: { fr: 'Équilibre en progrès', en: 'Balance improving', ja: 'バランス成長中' },
  },
  {
    conditionType: 'mindfulPosture',
    description: {
      fr: 'Vous avez travaillé la posture plusieurs fois.',
      en: 'You worked on posture several times.',
      ja: '姿勢カテゴリに取り組みました。',
    },
    icon: '↑',
    id: 'mindful_posture',
    title: { fr: 'Posture attentive', en: 'Mindful posture', ja: '姿勢を意識' },
  },
  {
    conditionType: 'calmBreathing',
    description: {
      fr: 'Vous avez pris le temps de respirer.',
      en: 'You took time to breathe.',
      ja: '呼吸の時間を作りました。',
    },
    icon: '~',
    id: 'calm_breathing',
    title: { fr: 'Respiration calme', en: 'Calm breathing', ja: 'ゆっくり呼吸' },
  },
];

function isUnlocked(conditionType: BadgeConditionType, insights: ProgressInsights, scores: UserCategoryScores) {
  switch (conditionType) {
    case 'firstSession':
      return insights.completedSessionsCount >= 1;
    case 'threeActiveDays':
      return insights.currentStreak >= 3 || insights.completedSessionsCount >= 3;
    case 'gentleRoutine':
      return insights.completedSessionsCount >= 5;
    case 'balanceImproving':
      return insights.overallScore >= 20;
    case 'mindfulPosture':
      return scores.posture >= 15;
    case 'calmBreathing':
      return scores.breathing >= 15;
    default:
      return false;
  }
}

export function getBadges(params: { insights: ProgressInsights; locale: Locale; scores: UserCategoryScores }): UserBadge[] {
  const { insights, locale, scores } = params;
  const now = new Date().toISOString();

  return badgeDefinitions.map((badge) => {
    const unlocked = isUnlocked(badge.conditionType, insights, scores);

    return {
      conditionType: badge.conditionType,
      description: badge.description[locale],
      icon: badge.icon,
      id: badge.id,
      title: badge.title[locale],
      unlocked,
      unlockedAt: unlocked ? now : undefined,
    };
  });
}

export function getShareableBadge(badges: UserBadge[]) {
  return badges.find((badge) => badge.unlocked) ?? null;
}
