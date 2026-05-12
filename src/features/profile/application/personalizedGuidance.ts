import type { Locale } from '../../../i18n/translations';
import type { UserCategoryScores } from '../../progress/domain/progress';
import { progressMetrics, type ProgressMetricKey } from '../../progress/domain/progress';
import type { WorkoutCategory } from '../../workouts/domain/workout';
import type { ProfileGoal, UserProfile } from '../domain/profile';

export type BmiCategory = 'underweight' | 'healthy' | 'overweight' | 'obesity';

export type BmiResult = {
  category: BmiCategory;
  value: number;
};

export type PersonalizedGuidance = {
  priorityCategory: WorkoutCategory;
  shortActionMessage: string;
  shortReasonMessage: string;
  recommendedExerciseStyle: string;
};

const goalPriorityCategories: Record<ProfileGoal, WorkoutCategory> = {
  balance: 'balance',
  flexibility: 'flexibility',
  generalHealth: 'postureSupport',
  strength: 'legStrength',
  weightLoss: 'lightCardio',
};

export function calculateBmi(profile: Pick<UserProfile, 'heightCm' | 'weightKg'>): BmiResult | null {
  const { heightCm, weightKg } = profile;

  if (!weightKg || !heightCm || weightKg <= 0 || heightCm < 100 || heightCm > 230) {
    return null;
  }

  const heightM = heightCm / 100;
  const value = weightKg / (heightM * heightM);

  if (value < 18.5) {
    return { category: 'underweight', value };
  }

  if (value < 25) {
    return { category: 'healthy', value };
  }

  if (value < 30) {
    return { category: 'overweight', value };
  }

  return { category: 'obesity', value };
}

export function getLowestMetricKey(scores: UserCategoryScores): ProgressMetricKey {
  return [...progressMetrics].sort((left, right) => scores[left.key] - scores[right.key])[0].key;
}

function getCategoryForMetric(metricKey: ProgressMetricKey): WorkoutCategory {
  return progressMetrics.find((metric) => metric.key === metricKey)?.category ?? 'postureSupport';
}

function getPriorityMetricKey(params: {
  profile: UserProfile | null;
  scores: UserCategoryScores;
}): ProgressMetricKey {
  const { profile, scores } = params;
  const hasAnyScore = progressMetrics.some((metric) => scores[metric.key] > 0);

  if (!hasAnyScore) {
    if (profile?.mobilityLevel === 'mostlySeated') {
      return 'breathing';
    }

    if (profile?.comfortLevel === 'veryGentle') {
      return 'posture';
    }
  }

  return getLowestMetricKey(scores);
}

function getPriorityMessage(metricKey: ProgressMetricKey, locale: Locale) {
  const messages: Record<ProgressMetricKey, { fr: string; en: string; ja: string }> = {
    balance: {
      fr: 'Priorité : équilibre. Travaillez la stabilité avec une chaise.',
      en: 'Priority: balance. Practice stability with a chair.',
      ja: '優先：バランス。椅子を使って安定を練習します。',
    },
    legs: {
      fr: 'Priorité : jambes. Renforcez doucement les jambes.',
      en: 'Priority: legs. Gently strengthen your legs.',
      ja: '優先：脚。脚をやさしく強くします。',
    },
    posture: {
      fr: 'Priorité : posture. Redressez le dos et relâchez les épaules.',
      en: 'Priority: posture. Lengthen your back and relax your shoulders.',
      ja: '優先：姿勢。背中を伸ばし肩を楽にします。',
    },
    flexibility: {
      fr: 'Priorité : souplesse. Étirez-vous doucement.',
      en: 'Priority: flexibility. Stretch gently.',
      ja: '優先：柔軟性。やさしく伸ばします。',
    },
    breathing: {
      fr: 'Priorité : respiration. Ralentissez et détendez le corps.',
      en: 'Priority: breathing. Slow down and relax your body.',
      ja: '優先：呼吸。ゆっくり体をゆるめます。',
    },
    core: {
      fr: 'Priorité : centre stable. Soutenez le tronc en douceur.',
      en: 'Priority: core. Support your trunk gently.',
      ja: '優先：体幹。体をやさしく支えます。',
    },
    cardio: {
      fr: 'Priorité : cardio léger. Bougez sans impact.',
      en: 'Priority: light cardio. Move without impact.',
      ja: '優先：軽い有酸素。衝撃なく動きます。',
    },
  };

  return messages[metricKey][locale];
}

export function getBmiCategoryLabel(category: BmiCategory, locale: Locale) {
  const labels: Record<BmiCategory, { fr: string; en: string; ja: string }> = {
    underweight: { fr: 'Insuffisance pondérale', en: 'Underweight', ja: '低体重の範囲' },
    healthy: { fr: 'Zone de poids santé', en: 'Healthy weight range', ja: '健康的な範囲' },
    overweight: { fr: 'Surpoids', en: 'Overweight', ja: 'やや高めの範囲' },
    obesity: { fr: 'Zone d’obésité', en: 'Obesity range', ja: '高めの範囲' },
  };

  return labels[category][locale];
}

export function getBmiActionMessage(bmi: BmiResult | null, locale: Locale) {
  if (!bmi) {
    if (locale === 'fr') return 'Choisissez une séance confortable.';
    if (locale === 'ja') return '無理のないセッションを選びましょう。';
    return 'Choose a comfortable session.';
  }

  const messages: Record<BmiCategory, { fr: string; en: string; ja: string }> = {
    underweight: {
      fr: 'Choisissez une séance très douce.',
      en: 'Choose a very gentle session.',
      ja: 'とてもやさしいセッションを選びましょう。',
    },
    healthy: {
      fr: 'Gardez une routine régulière.',
      en: 'Keep a regular routine.',
      ja: '定期的な習慣を続けましょう。',
    },
    overweight: {
      fr: 'Avancez par petites séances régulières.',
      en: 'Progress with short, regular sessions.',
      ja: '短いセッションを定期的に続けましょう。',
    },
    obesity: {
      fr: 'Commencez doucement, sans impact.',
      en: 'Start gently, without impact.',
      ja: '衝撃の少ない動きからやさしく始めましょう。',
    },
  };

  return messages[bmi.category][locale];
}

function getExerciseStyle(params: {
  bmi: BmiResult | null;
  locale: Locale;
  profile: UserProfile | null;
}) {
  const { bmi, locale, profile } = params;

  if (profile?.mobilityLevel === 'mostlySeated') {
    if (locale === 'fr') return 'Séance assise et douce.';
    if (locale === 'ja') return '座ってできるやさしいセッション。';
    return 'Seated and gentle session.';
  }

  if (profile?.comfortLevel === 'veryGentle' || bmi?.category === 'underweight') {
    if (locale === 'fr') return 'Très doux, avec pauses.';
    if (locale === 'ja') return 'とてもやさしく、休みながら。';
    return 'Very gentle, with breaks.';
  }

  if (bmi?.category === 'overweight' || bmi?.category === 'obesity') {
    if (locale === 'fr') return 'Court, régulier, sans impact.';
    if (locale === 'ja') return '短く、定期的に、衝撃少なく。';
    return 'Short, regular, low impact.';
  }

  if (locale === 'fr') return 'Doux et régulier.';
  if (locale === 'ja') return 'やさしく定期的に。';
  return 'Gentle and regular.';
}

export function getPersonalizedGuidance(params: {
  locale: Locale;
  profile: UserProfile | null;
  scores: UserCategoryScores;
}): PersonalizedGuidance {
  const { locale, profile, scores } = params;
  const metricKey = getPriorityMetricKey({ profile, scores });
  const lowestCategory = getCategoryForMetric(metricKey);
  const hasAnyScore = progressMetrics.some((metric) => scores[metric.key] > 0);
  const priorityCategory =
    !hasAnyScore && profile?.goal ? goalPriorityCategories[profile.goal] ?? lowestCategory : lowestCategory;
  const bmi = profile ? calculateBmi(profile) : null;

  return {
    priorityCategory,
    shortActionMessage: getBmiActionMessage(bmi, locale),
    shortReasonMessage: getPriorityMessage(metricKey, locale),
    recommendedExerciseStyle: getExerciseStyle({ bmi, locale, profile }),
  };
}
