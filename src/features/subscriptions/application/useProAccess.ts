import { useCallback } from 'react';

import { useMockSubscription } from './MockSubscriptionProvider';
import { canStartWorkoutToday, isProUser } from './subscriptionRules';

export type ProFeatureKey =
  | 'calmBgmFullLibrary'
  | 'progressCharts'
  | 'sevenDayPlan'
  | 'unlimitedWorkouts';

export type BgmLibraryAccess = 'basic' | 'full';

export function useProAccess() {
  const subscription = useMockSubscription();
  const isPro = isProUser(subscription.subscriptionStatus);

  // TODO App Store subscriptions:
  // Replace MockSubscriptionProvider as the backing source with verified App Store
  // entitlement state, then keep all Free/Pro feature checks routed through this hook.
  // Future App Store or RevenueCat code should update the subscription status source,
  // not individual screens.
  const hasAccess = useCallback(
    (feature: ProFeatureKey) => {
      if (feature === 'unlimitedWorkouts') {
        return isPro;
      }

      return isPro;
    },
    [isPro],
  );

  return {
    canStartWorkoutToday: canStartWorkoutToday({
      completedWorkoutDateKeys: subscription.completedWorkoutDateKeys,
      subscriptionStatus: subscription.subscriptionStatus,
    }),
    canUseFullBgmLibrary: hasAccess('calmBgmFullLibrary'),
    canUseProgressCharts: hasAccess('progressCharts'),
    canUseSevenDayPlan: hasAccess('sevenDayPlan'),
    bgmLibraryAccess: (hasAccess('calmBgmFullLibrary') ? 'full' : 'basic') as BgmLibraryAccess,
    hasAccess,
    isPro,
    subscriptionStatus: subscription.subscriptionStatus,
  };
}
