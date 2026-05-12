import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { SubscriptionPackageIdentifier, SubscriptionStatus } from '../domain/subscription';
import { purchasePackage, restorePurchases } from '../infrastructure/revenueCatService';
import { getTodayKey, isProUser } from './subscriptionRules';

type MockSubscriptionContextValue = {
  subscriptionStatus: SubscriptionStatus;
  completedWorkoutDateKeys: string[];
  isPro: boolean;
  isSubscriptionLoaded: boolean;
  markWorkoutCompletedToday: () => void;
  purchaseMockPlan: (packageIdentifier: SubscriptionPackageIdentifier) => void;
  restorePurchasesPlaceholder: () => void;
};

const MockSubscriptionContext = createContext<MockSubscriptionContextValue | undefined>(undefined);
const SUBSCRIPTION_STORAGE_KEY = 'dailyfit7.subscription.v1';
const COMPLETED_DATES_STORAGE_KEY = 'dailyfit7.completedWorkoutDateKeys.v1';

function parseSubscriptionStatus(value: string | null): SubscriptionStatus {
  if (!value) {
    return {
      plan: 'free',
      isActive: false,
    };
  }

  try {
    const parsed = JSON.parse(value) as Partial<SubscriptionStatus>;

    if (
      parsed.plan === 'free' ||
      parsed.plan === 'weekly' ||
      parsed.plan === 'monthly' ||
      parsed.plan === 'yearly'
    ) {
      return {
        plan: parsed.plan,
        isActive: parsed.isActive === true,
        currentPeriodEndsAt:
          typeof parsed.currentPeriodEndsAt === 'string' ? parsed.currentPeriodEndsAt : undefined,
      };
    }
  } catch {
    // Keep the free plan fallback below.
  }

  return {
    plan: 'free',
    isActive: false,
  };
}

function parseCompletedDateKeys(value: string | null) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function MockSubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
    plan: 'free',
    isActive: false,
  });
  const [completedWorkoutDateKeys, setCompletedWorkoutDateKeys] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadStoredSubscriptionState() {
      const [storedSubscriptionStatus, storedCompletedDateKeys] = await Promise.all([
        AsyncStorage.getItem(SUBSCRIPTION_STORAGE_KEY),
        AsyncStorage.getItem(COMPLETED_DATES_STORAGE_KEY),
      ]);

      if (!isMounted) {
        return;
      }

      setSubscriptionStatus(parseSubscriptionStatus(storedSubscriptionStatus));
      setCompletedWorkoutDateKeys(parseCompletedDateKeys(storedCompletedDateKeys));
      setIsLoaded(true);
    }

    void loadStoredSubscriptionState().catch(() => {
      if (isMounted) {
        setIsLoaded(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    void AsyncStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscriptionStatus));
  }, [isLoaded, subscriptionStatus]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    void AsyncStorage.setItem(COMPLETED_DATES_STORAGE_KEY, JSON.stringify(completedWorkoutDateKeys));
  }, [completedWorkoutDateKeys, isLoaded]);

  const value = useMemo<MockSubscriptionContextValue>(
    () => ({
      subscriptionStatus,
      completedWorkoutDateKeys,
      isPro: isProUser(subscriptionStatus),
      isSubscriptionLoaded: isLoaded,
      markWorkoutCompletedToday: () => {
        const todayKey = getTodayKey();
        setCompletedWorkoutDateKeys((current) =>
          current.includes(todayKey) ? current : [...current, todayKey],
        );
      },
      purchaseMockPlan: (packageIdentifier) => {
        // TODO App Store subscriptions: replace this dev Pro state update with
        // verified App Store entitlement state before production release.
        void purchasePackage(packageIdentifier);
        setSubscriptionStatus({
          plan: packageIdentifier,
          isActive: true,
          currentPeriodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        });
      },
      restorePurchasesPlaceholder: () => {
        // TODO App Store subscriptions: replace this with real App Store restore flow.
        void restorePurchases();
      },
    }),
    [completedWorkoutDateKeys, subscriptionStatus],
  );

  return (
    <MockSubscriptionContext.Provider value={value}>
      {children}
    </MockSubscriptionContext.Provider>
  );
}

export function useMockSubscription() {
  const context = useContext(MockSubscriptionContext);

  if (!context) {
    throw new Error('useMockSubscription must be used within MockSubscriptionProvider');
  }

  return context;
}
