export type RewardsState = {
  bodyCheckHistory: BodyCheckEntry[];
  completedWorkoutDates: string[];
  lastLoginBonusDate: string | null;
  lastAppOpenDate: string | null;
  lastAbsencePenaltyCheckedDate: string | null;
  lastBodyCheckDate: string | null;
  lastNoWorkoutPenaltyCheckedDate: string | null;
  latestBmi: number | null;
  loginDaysCount: number;
  openedDates: string[];
  medalLevel: number;
  previousBmi: number | null;
  shownMedalModals: string[];
  totalPoints: number;
  welcomeMedalAwarded: boolean;
};

export type BodyCheckEntry = {
  checkedAt: string;
  heightCm: number;
  improved: boolean;
  newBmi: number;
  previousBmi: number | null;
  weightKg: number;
};

export type PointAdjustmentReason =
  | 'daily'
  | 'sevenDay'
  | 'thirtyDay'
  | 'yearly'
  | 'missed_days'
  | 'no_workout_day'
  | 'body_check';

export type PointAdjustment = {
  dateKey: string;
  points: number;
  reason: PointAdjustmentReason;
};

export type LoginBonusResult = {
  alreadyAwarded: boolean;
  bonusPoints: number;
  bonusReasons: Array<'daily' | 'sevenDay' | 'thirtyDay' | 'yearly'>;
  nextState: RewardsState;
  previousState: RewardsState;
  pointAdjustments: PointAdjustment[];
};

export const MAX_MEDAL_LEVEL = 10;
export const POINTS_PER_MEDAL = 50;

export const medalTiers = [
  { level: 1, name: 'Bronze', pointsRequired: 50 },
  { level: 2, name: 'Silver', pointsRequired: 100 },
  { level: 3, name: 'Gold', pointsRequired: 150 },
  { level: 4, name: 'Platinum', pointsRequired: 200 },
  { level: 5, name: 'Emerald', pointsRequired: 250 },
  { level: 6, name: 'Diamond', pointsRequired: 300 },
  { level: 7, name: 'Master', pointsRequired: 350 },
  { level: 8, name: 'Grand Master', pointsRequired: 400 },
  { level: 9, name: 'Champion', pointsRequired: 450 },
  { level: 10, name: 'Legend', pointsRequired: 500 },
] as const;

export const initialRewardsState: RewardsState = {
  bodyCheckHistory: [],
  completedWorkoutDates: [],
  lastLoginBonusDate: null,
  lastAppOpenDate: null,
  lastAbsencePenaltyCheckedDate: null,
  lastBodyCheckDate: null,
  lastNoWorkoutPenaltyCheckedDate: null,
  latestBmi: null,
  loginDaysCount: 0,
  medalLevel: 0,
  openedDates: [],
  previousBmi: null,
  shownMedalModals: [],
  totalPoints: 0,
  welcomeMedalAwarded: false,
};

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function addDays(dateKey: string, days: number) {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return getLocalDateKey(date);
}

function dateDiffInDays(fromDateKey: string, toDateKey: string) {
  const from = parseDateKey(fromDateKey).getTime();
  const to = parseDateKey(toDateKey).getTime();
  return Math.max(0, Math.round((to - from) / (24 * 60 * 60 * 1000)));
}

export function calculateMedalLevel(totalPoints: number) {
  return Math.min(MAX_MEDAL_LEVEL, Math.floor(Math.max(0, totalPoints) / POINTS_PER_MEDAL));
}

export function getCurrentMedalName(totalPoints: number) {
  const medalLevel = calculateMedalLevel(totalPoints);

  if (medalLevel <= 0) {
    return 'No medal yet';
  }

  return medalTiers[medalLevel - 1].name;
}

export function getNextMedal(totalPoints: number) {
  return medalTiers.find((tier) => totalPoints < tier.pointsRequired) ?? null;
}

export function calculateLoginBonus(current: RewardsState, todayKey = getLocalDateKey()): LoginBonusResult {
  if (current.lastLoginBonusDate === todayKey && current.lastAppOpenDate === todayKey) {
    return {
      alreadyAwarded: true,
      bonusPoints: 0,
      bonusReasons: [],
      nextState: current,
      previousState: current,
      pointAdjustments: [],
    };
  }

  const pointAdjustments: PointAdjustment[] = [];
  let nextTotalPoints = current.totalPoints;
  let openedDates = current.openedDates.includes(todayKey)
    ? current.openedDates
    : [...current.openedDates, todayKey];
  let lastAbsencePenaltyCheckedDate = current.lastAbsencePenaltyCheckedDate;
  let lastNoWorkoutPenaltyCheckedDate = current.lastNoWorkoutPenaltyCheckedDate;

  if (current.lastAppOpenDate && current.lastAppOpenDate !== todayKey) {
    const missedDays = Math.max(0, dateDiffInDays(current.lastAppOpenDate, todayKey) - 1);
    const missedPenalty = missedDays * 2;

    if (missedPenalty > 0) {
      const points = -Math.min(nextTotalPoints, missedPenalty);
      nextTotalPoints += points;
      pointAdjustments.push({ dateKey: todayKey, points, reason: 'missed_days' });
    }

    lastAbsencePenaltyCheckedDate = todayKey;
  }

  const noWorkoutStartDate =
    current.lastNoWorkoutPenaltyCheckedDate ?? (current.openedDates.length > 0 ? current.openedDates[0] : null);

  if (noWorkoutStartDate) {
    let cursor = current.lastNoWorkoutPenaltyCheckedDate
      ? addDays(current.lastNoWorkoutPenaltyCheckedDate, 1)
      : noWorkoutStartDate;

    while (cursor < todayKey) {
      if (current.openedDates.includes(cursor) && !current.completedWorkoutDates?.includes(cursor)) {
        const points = -Math.min(nextTotalPoints, 1);
        if (points < 0) {
          nextTotalPoints += points;
          pointAdjustments.push({ dateKey: cursor, points, reason: 'no_workout_day' });
        }
      }
      cursor = addDays(cursor, 1);
    }

    lastNoWorkoutPenaltyCheckedDate = addDays(todayKey, -1);
  }

  const nextLoginDaysCount = current.loginDaysCount + 1;
  const bonusReasons: LoginBonusResult['bonusReasons'] = ['daily'];
  let bonusPoints = 1;

  if (nextLoginDaysCount % 7 === 0) {
    bonusPoints += 5;
    bonusReasons.push('sevenDay');
  }

  if (nextLoginDaysCount % 30 === 0) {
    bonusPoints += 20;
    bonusReasons.push('thirtyDay');
  }

  if (nextLoginDaysCount % 365 === 0) {
    bonusPoints += 100;
    bonusReasons.push('yearly');
  }

  nextTotalPoints += bonusPoints;
  bonusReasons.forEach((reason) => {
    const points = reason === 'daily' ? 1 : reason === 'sevenDay' ? 5 : reason === 'thirtyDay' ? 20 : 100;
    pointAdjustments.push({ dateKey: todayKey, points, reason });
  });

  return {
    alreadyAwarded: false,
    bonusPoints,
    bonusReasons,
    nextState: {
      bodyCheckHistory: current.bodyCheckHistory,
      completedWorkoutDates: current.completedWorkoutDates,
      lastLoginBonusDate: todayKey,
      lastAppOpenDate: todayKey,
      lastAbsencePenaltyCheckedDate,
      lastBodyCheckDate: current.lastBodyCheckDate,
      lastNoWorkoutPenaltyCheckedDate,
      latestBmi: current.latestBmi,
      loginDaysCount: nextLoginDaysCount,
      medalLevel: calculateMedalLevel(nextTotalPoints),
      openedDates,
      previousBmi: current.previousBmi,
      shownMedalModals: current.shownMedalModals,
      totalPoints: nextTotalPoints,
      welcomeMedalAwarded: current.welcomeMedalAwarded,
    },
    pointAdjustments,
    previousState: current,
  };
}

export function addPoints(current: RewardsState, points: number): RewardsState {
  const totalPoints = Math.max(0, current.totalPoints + Math.max(0, points));

  return {
    ...current,
    medalLevel: calculateMedalLevel(totalPoints),
    totalPoints,
  };
}

export function distanceToNormalBmiRange(bmi: number) {
  if (bmi < 18.5) {
    return 18.5 - bmi;
  }

  if (bmi > 24.9) {
    return bmi - 24.9;
  }

  return 0;
}

export function calculateBmiValue(weightKg: number, heightCm: number) {
  if (weightKg <= 0 || heightCm < 100 || heightCm > 230) {
    return null;
  }

  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function isBodyCheckDue(current: RewardsState, todayKey = getLocalDateKey()) {
  const referenceDate = current.lastBodyCheckDate ?? current.openedDates[0] ?? current.lastLoginBonusDate;

  if (!referenceDate) {
    return false;
  }

  return dateDiffInDays(referenceDate, todayKey) >= 7;
}

export function recordBodyCheck(params: {
  current: RewardsState;
  heightCm: number;
  todayKey?: string;
  weightKg: number;
}) {
  const todayKey = params.todayKey ?? getLocalDateKey();
  const newBmi = calculateBmiValue(params.weightKg, params.heightCm);
  const isBonusEligible =
    !params.current.lastBodyCheckDate || dateDiffInDays(params.current.lastBodyCheckDate, todayKey) >= 7;

  if (newBmi === null) {
    return {
      bonusPoints: 0,
      improved: false,
      nextState: params.current,
      previousBmi: params.current.latestBmi,
    };
  }

  const previousBmi = params.current.latestBmi ?? params.current.previousBmi;
  const previousDistance = previousBmi === null ? null : distanceToNormalBmiRange(previousBmi);
  const nextDistance = distanceToNormalBmiRange(newBmi);
  const improved =
    previousDistance === null
      ? false
      : previousDistance === 0
        ? nextDistance === 0
        : nextDistance < previousDistance;
  const bonusPoints = isBonusEligible && improved ? 1 : 0;
  const totalPoints = Math.max(0, params.current.totalPoints + bonusPoints);
  const entry: BodyCheckEntry = {
    checkedAt: todayKey,
    heightCm: params.heightCm,
    improved,
    newBmi,
    previousBmi,
    weightKg: params.weightKg,
  };

  return {
    bonusPoints,
    improved,
    nextState: {
      ...params.current,
      bodyCheckHistory: [...params.current.bodyCheckHistory, entry],
      lastBodyCheckDate: todayKey,
      latestBmi: newBmi,
      medalLevel: calculateMedalLevel(totalPoints),
      previousBmi: newBmi,
      totalPoints,
    },
    previousBmi,
  };
}

export function awardWelcomeMedal(current: RewardsState): RewardsState {
  if (current.welcomeMedalAwarded) {
    return current;
  }

  return {
    ...current,
    welcomeMedalAwarded: true,
  };
}
