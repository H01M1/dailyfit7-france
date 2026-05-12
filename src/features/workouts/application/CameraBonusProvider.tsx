import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { getTodayKey } from '../../progress/application/progressScoring';

export const CAMERA_BONUS_PER_CHECK = 1;
export const MAX_CAMERA_BONUS_PER_WORKOUT = 3;
export const MAX_CAMERA_BONUS_PER_DAY = 6;

type AwardCameraBonusResult = {
  pointsAwarded: number;
  workoutBonus: number;
  dailyBonus: number;
};

type CameraBonusContextValue = {
  hasAcceptedCameraConsent: boolean;
  isCameraBonusEnabled: boolean;
  acceptCameraConsent: () => void;
  setCameraBonusEnabled: (enabled: boolean) => void;
  awardCameraBonus: (workoutId: string) => AwardCameraBonusResult;
  getWorkoutCameraBonus: (workoutId: string) => number;
  clearWorkoutCameraBonus: (workoutId: string) => void;
};

const CameraBonusContext = createContext<CameraBonusContextValue | undefined>(undefined);

export function CameraBonusProvider({ children }: { children: ReactNode }) {
  const [hasAcceptedCameraConsent, setHasAcceptedCameraConsent] = useState(false);
  const [isCameraBonusEnabled, setCameraBonusEnabled] = useState(false);
  const [cameraBonusByWorkoutId, setCameraBonusByWorkoutId] = useState<Record<string, number>>({});
  const [cameraBonusByDateKey, setCameraBonusByDateKey] = useState<Record<string, number>>({});

  const value = useMemo<CameraBonusContextValue>(
    () => ({
      hasAcceptedCameraConsent,
      isCameraBonusEnabled,
      acceptCameraConsent: () => {
        setHasAcceptedCameraConsent(true);
        setCameraBonusEnabled(true);
      },
      setCameraBonusEnabled,
      awardCameraBonus: (workoutId) => {
        const todayKey = getTodayKey();
        const workoutCurrent = cameraBonusByWorkoutId[workoutId] ?? 0;
        const dailyCurrent = cameraBonusByDateKey[todayKey] ?? 0;
        const canAward =
          workoutCurrent < MAX_CAMERA_BONUS_PER_WORKOUT &&
          dailyCurrent < MAX_CAMERA_BONUS_PER_DAY;
        const pointsAwarded = canAward ? CAMERA_BONUS_PER_CHECK : 0;
        const workoutBonus = workoutCurrent + pointsAwarded;
        const dailyBonus = dailyCurrent + pointsAwarded;

        if (pointsAwarded > 0) {
          setCameraBonusByWorkoutId((current) => ({
            ...current,
            [workoutId]: workoutBonus,
          }));
          setCameraBonusByDateKey((current) => ({
            ...current,
            [todayKey]: dailyBonus,
          }));
        }

        return {
          pointsAwarded,
          workoutBonus,
          dailyBonus,
        };
      },
      getWorkoutCameraBonus: (workoutId) => cameraBonusByWorkoutId[workoutId] ?? 0,
      clearWorkoutCameraBonus: (workoutId) => {
        setCameraBonusByWorkoutId((current) => {
          const next = { ...current };
          delete next[workoutId];
          return next;
        });
      },
    }),
    [cameraBonusByDateKey, cameraBonusByWorkoutId, hasAcceptedCameraConsent, isCameraBonusEnabled],
  );

  return <CameraBonusContext.Provider value={value}>{children}</CameraBonusContext.Provider>;
}

export function useCameraBonus() {
  const context = useContext(CameraBonusContext);

  if (!context) {
    throw new Error('useCameraBonus must be used within CameraBonusProvider');
  }

  return context;
}
