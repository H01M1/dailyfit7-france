export type SubscriptionPlan = 'free' | 'weekly' | 'monthly' | 'yearly';

export type SubscriptionPackageIdentifier = Exclude<SubscriptionPlan, 'free'>;

export type SubscriptionStatus = {
  plan: SubscriptionPlan;
  isActive: boolean;
  currentPeriodEndsAt?: string;
};

export type PricingOption = {
  plan: SubscriptionPackageIdentifier;
  packageIdentifier: SubscriptionPackageIdentifier;
  productId: string;
  price: string;
  cadenceKey: 'subscriptions.weekly' | 'subscriptions.monthly' | 'subscriptions.yearly';
};
