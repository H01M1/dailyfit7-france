import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { TEMP_USE_SCREENSHOT_POINTS_178 } from '../../../config/developerFeatures';
import { useMockAuth } from '../../auth/application/MockAuthProvider';
import {
  addPoints,
  awardWelcomeMedal as awardWelcomeMedalState,
  calculateMedalLevel,
  calculateLoginBonus,
  initialRewardsState,
  isBodyCheckDue as isBodyCheckDueState,
  medalTiers,
  recordBodyCheck as recordBodyCheckState,
  type PointAdjustment,
  type LoginBonusResult,
  type RewardsState,
} from '../domain/rewards';
import { syncRewardsToSupabase } from '../infrastructure/supabaseRewardsService';
import { MedalEarnedModal } from '../presentation/MedalEarnedModal';
import { useMockSubscription } from '../../subscriptions/application/MockSubscriptionProvider';

const REWARDS_STORAGE_KEY = 'dailyfit7.rewards.v1';
let loginBonusAwardPromise: Promise<LoginBonusResult> | null = null;

type RewardsContextValue = {
  isRewardsLoaded: boolean;
  awardWelcomeMedal: () => void;
  lastLoginBonus: LoginBonusResult | null;
  lastPointAdjustments: PointAdjustment[];
  isBodyCheckDue: boolean;
  recordBodyCheck: (params: { heightCm: number; weightKg: number }) => {
    bonusPoints: number;
    improved: boolean;
    previousBmi: number | null;
  };
  recordWorkoutPoints: (points: number) => void;
  skipBodyCheck: () => void;
  rewards: RewardsState;
};

const RewardsContext = createContext<RewardsContextValue | undefined>(undefined);
const WELCOME_MEDAL_MODAL_KEY = 'welcome';

type PendingMedalModal = {
  medalName: string;
  message: string;
  title: string;
};

function parseRewardsState(value: string | null): RewardsState {
  if (!value) {
    return initialRewardsState;
  }

  try {
    const parsed = JSON.parse(value) as Partial<RewardsState>;

    return {
      bodyCheckHistory: Array.isArray(parsed.bodyCheckHistory)
        ? parsed.bodyCheckHistory.filter((value): value is RewardsState['bodyCheckHistory'][number] => Boolean(value))
        : [],
      completedWorkoutDates: Array.isArray(parsed.completedWorkoutDates)
        ? parsed.completedWorkoutDates.filter((value): value is string => typeof value === 'string')
        : [],
      lastLoginBonusDate:
        typeof parsed.lastLoginBonusDate === 'string' ? parsed.lastLoginBonusDate : null,
      lastAppOpenDate: typeof parsed.lastAppOpenDate === 'string' ? parsed.lastAppOpenDate : null,
      lastAbsencePenaltyCheckedDate:
        typeof parsed.lastAbsencePenaltyCheckedDate === 'string' ? parsed.lastAbsencePenaltyCheckedDate : null,
      lastBodyCheckDate: typeof parsed.lastBodyCheckDate === 'string' ? parsed.lastBodyCheckDate : null,
      lastNoWorkoutPenaltyCheckedDate:
        typeof parsed.lastNoWorkoutPenaltyCheckedDate === 'string'
          ? parsed.lastNoWorkoutPenaltyCheckedDate
          : null,
      latestBmi: typeof parsed.latestBmi === 'number' ? parsed.latestBmi : null,
      loginDaysCount:
        typeof parsed.loginDaysCount === 'number' && parsed.loginDaysCount >= 0
          ? parsed.loginDaysCount
          : 0,
      medalLevel:
        typeof parsed.medalLevel === 'number' && parsed.medalLevel >= 0 ? parsed.medalLevel : 0,
      shownMedalModals: Array.isArray(parsed.shownMedalModals)
        ? parsed.shownMedalModals.filter((value): value is string => typeof value === 'string')
        : [],
      openedDates: Array.isArray(parsed.openedDates)
        ? parsed.openedDates.filter((value): value is string => typeof value === 'string')
        : [],
      previousBmi: typeof parsed.previousBmi === 'number' ? parsed.previousBmi : null,
      totalPoints:
        typeof parsed.totalPoints === 'number' && parsed.totalPoints >= 0 ? parsed.totalPoints : 0,
      welcomeMedalAwarded: parsed.welcomeMedalAwarded === true,
    };
  } catch {
    return initialRewardsState;
  }
}

async function persistRewards(rewards: RewardsState) {
  await AsyncStorage.setItem(REWARDS_STORAGE_KEY, JSON.stringify(rewards));
}

function normalMedalModalKey(level: number) {
  return `normal-${level}`;
}

function buildNormalMedalModal(level: number): PendingMedalModal | null {
  const tier = medalTiers[level - 1];

  if (!tier) {
    return null;
  }

  return {
    medalName: tier.name,
    message: 'Great progress. Keep going gently.',
    title: `${tier.name} Medal earned!`,
  };
}

function addShownMedalModal(rewards: RewardsState, key: string) {
  if (rewards.shownMedalModals.includes(key)) {
    return rewards;
  }

  return {
    ...rewards,
    shownMedalModals: [...rewards.shownMedalModals, key],
  };
}

async function loadAndAwardToday(completedWorkoutDateKeys: string[]) {
  if (loginBonusAwardPromise) {
    return loginBonusAwardPromise;
  }

  loginBonusAwardPromise = (async () => {
    const storedRewards = parseRewardsState(await AsyncStorage.getItem(REWARDS_STORAGE_KEY));
    const bonusResult = calculateLoginBonus({
      ...storedRewards,
      completedWorkoutDates: completedWorkoutDateKeys,
    });

    if (!bonusResult.alreadyAwarded) {
      await persistRewards(bonusResult.nextState);
    }

    return bonusResult;
  })();

  try {
    return await loginBonusAwardPromise;
  } finally {
    loginBonusAwardPromise = null;
  }
}

export function RewardsProvider({ children }: { children: ReactNode }) {
  const { user } = useMockAuth();
  const { completedWorkoutDateKeys, isSubscriptionLoaded } = useMockSubscription();
  const [isRewardsLoaded, setIsRewardsLoaded] = useState(false);
  const [lastLoginBonus, setLastLoginBonus] = useState<LoginBonusResult | null>(null);
  const [lastPointAdjustments, setLastPointAdjustments] = useState<PointAdjustment[]>([]);
  const [pendingMedalModal, setPendingMedalModal] = useState<PendingMedalModal | null>(null);
  const [rewards, setRewards] = useState<RewardsState>(initialRewardsState);
  const hasProcessedLaunchBonus = useRef(false);
  const visibleRewards: RewardsState = TEMP_USE_SCREENSHOT_POINTS_178
    ? {
        ...rewards,
        medalLevel: calculateMedalLevel(178),
        totalPoints: 178,
        welcomeMedalAwarded: true,
      }
    : rewards;

  useEffect(() => {
    let isMounted = true;

    async function loadAndAward() {
      if (!isSubscriptionLoaded) {
        return;
      }

      if (hasProcessedLaunchBonus.current) {
        return;
      }

      hasProcessedLaunchBonus.current = true;

      const bonusResult = await loadAndAwardToday(completedWorkoutDateKeys);

      if (!isMounted) {
        return;
      }

      let nextRewards = bonusResult.nextState;
      const newLoginMedalLevel =
        !bonusResult.alreadyAwarded && nextRewards.medalLevel > bonusResult.previousState.medalLevel
          ? nextRewards.medalLevel
          : 0;

      if (newLoginMedalLevel > 0) {
        const modalKey = normalMedalModalKey(newLoginMedalLevel);

        if (!nextRewards.shownMedalModals.includes(modalKey)) {
          nextRewards = addShownMedalModal(nextRewards, modalKey);
          void persistRewards(nextRewards).catch((error) => {
            console.log(`[Rewards] Local rewards save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
          });
          setPendingMedalModal(buildNormalMedalModal(newLoginMedalLevel));
        }
      }

      setRewards(nextRewards);
      setLastLoginBonus(bonusResult.alreadyAwarded ? null : bonusResult);
      setLastPointAdjustments(bonusResult.pointAdjustments);
      setIsRewardsLoaded(true);

    }

    void loadAndAward().catch((error) => {
      console.log(`[Rewards] Local rewards load failed: ${error instanceof Error ? error.message : 'unknown error'}`);
      if (isMounted) {
        hasProcessedLaunchBonus.current = false;
        setRewards(initialRewardsState);
        setIsRewardsLoaded(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [completedWorkoutDateKeys, isSubscriptionLoaded]);

  useEffect(() => {
    if (!isRewardsLoaded) {
      return;
    }

    void syncRewardsToSupabase(user?.id, rewards).catch(() => {
      // Local rewards remain available. Sync can be retried on a later app launch.
    });
  }, [isRewardsLoaded, rewards, user?.id]);

  const value = useMemo<RewardsContextValue>(
    () => ({
      isRewardsLoaded,
      isBodyCheckDue: isBodyCheckDueState(rewards),
      awardWelcomeMedal: () => {
        setRewards((current) => {
          const nextRewards = awardWelcomeMedalState(current);

          if (nextRewards === current) {
            return current;
          }

          const updatedRewards = addShownMedalModal(nextRewards, WELCOME_MEDAL_MODAL_KEY);
          const shouldShowModal = !current.shownMedalModals.includes(WELCOME_MEDAL_MODAL_KEY);

          if (shouldShowModal) {
            setPendingMedalModal({
              medalName: 'Welcome Medal',
              message: 'Thank you for starting DailyFit7.',
              title: 'Welcome Medal earned!',
            });
          }

          void persistRewards(updatedRewards).catch((error) => {
            console.log(`[Rewards] Local rewards save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
          });
          return updatedRewards;
        });
      },
      lastLoginBonus,
      lastPointAdjustments,
      recordBodyCheck: ({ heightCm, weightKg }) => {
        const result = recordBodyCheckState({ current: rewards, heightCm, weightKg });

        setRewards((current) => {
          const currentResult = current === rewards ? result : recordBodyCheckState({ current, heightCm, weightKg });
          let updatedRewards = currentResult.nextState;

          if (updatedRewards.medalLevel > current.medalLevel) {
            const modalKey = normalMedalModalKey(updatedRewards.medalLevel);

            if (!updatedRewards.shownMedalModals.includes(modalKey)) {
              updatedRewards = addShownMedalModal(updatedRewards, modalKey);
              setPendingMedalModal(buildNormalMedalModal(updatedRewards.medalLevel));
            }
          }

          void persistRewards(updatedRewards).catch((error) => {
            console.log(`[Rewards] Local rewards save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
          });

          if (currentResult.bonusPoints > 0) {
            setLastPointAdjustments([
              {
                dateKey: updatedRewards.lastBodyCheckDate ?? '',
                points: currentResult.bonusPoints,
                reason: 'body_check',
              },
            ]);
          }

          return updatedRewards;
        });

        return {
          bonusPoints: result.bonusPoints,
          improved: result.improved,
          previousBmi: result.previousBmi,
        };
      },
      recordWorkoutPoints: (points) => {
        setRewards((current) => {
          const nextRewards = addPoints(current, points);
          let updatedRewards = nextRewards;

          if (nextRewards.medalLevel > current.medalLevel) {
            const modalKey = normalMedalModalKey(nextRewards.medalLevel);

            if (!updatedRewards.shownMedalModals.includes(modalKey)) {
              updatedRewards = addShownMedalModal(updatedRewards, modalKey);
              setPendingMedalModal(buildNormalMedalModal(nextRewards.medalLevel));
            }
          }

          void persistRewards(updatedRewards).catch((error) => {
            console.log(`[Rewards] Local rewards save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
          });
          return updatedRewards;
        });
      },
      skipBodyCheck: () => {
        setRewards((current) => {
          const updatedRewards = {
            ...current,
            lastBodyCheckDate: new Date().toISOString().slice(0, 10),
          };

          void persistRewards(updatedRewards).catch((error) => {
            console.log(`[Rewards] Local rewards save failed: ${error instanceof Error ? error.message : 'unknown error'}`);
          });

          return updatedRewards;
        });
      },
      rewards: visibleRewards,
    }),
    [isRewardsLoaded, lastLoginBonus, lastPointAdjustments, rewards, visibleRewards],
  );

  return (
    <RewardsContext.Provider value={value}>
      {children}
      <MedalEarnedModal
        medalName={pendingMedalModal?.medalName ?? ''}
        message={pendingMedalModal?.message ?? ''}
        onClose={() => setPendingMedalModal(null)}
        title={pendingMedalModal?.title ?? ''}
        visible={pendingMedalModal !== null}
      />
    </RewardsContext.Provider>
  );
}

export function useRewards() {
  const context = useContext(RewardsContext);

  if (!context) {
    throw new Error('useRewards must be used within RewardsProvider');
  }

  return context;
}
