import type { SubscriptionStatus } from '../domain/subscription';

export function isProUser(subscriptionStatus: SubscriptionStatus) {
  return subscriptionStatus.isActive && subscriptionStatus.plan !== 'free';
}

export function getTodayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function canStartWorkoutToday(params: {
  subscriptionStatus: SubscriptionStatus;
  completedWorkoutDateKeys: string[];
  todayKey?: string;
}) {
  if (isProUser(params.subscriptionStatus)) {
    return true;
  }

  const todayKey = params.todayKey ?? getTodayKey();
  return !params.completedWorkoutDateKeys.includes(todayKey);
}
