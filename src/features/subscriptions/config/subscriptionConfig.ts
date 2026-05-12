import type { PricingOption } from '../domain/subscription';

export const revenueCatEntitlementId = 'pro';

export const subscriptionProducts: PricingOption[] = [
  {
    plan: 'weekly',
    packageIdentifier: 'weekly',
    productId: 'dailyfit7_fr_weekly',
    price: '€6.99',
    cadenceKey: 'subscriptions.weekly',
  },
  {
    plan: 'monthly',
    packageIdentifier: 'monthly',
    productId: 'dailyfit7_fr_monthly',
    price: '€14.99',
    cadenceKey: 'subscriptions.monthly',
  },
  {
    plan: 'yearly',
    packageIdentifier: 'yearly',
    productId: 'dailyfit7_fr_yearly',
    price: '€69.99',
    cadenceKey: 'subscriptions.yearly',
  },
];

export const subscriptionPackageIdentifiers = subscriptionProducts.map(
  (product) => product.packageIdentifier,
);

export const defaultSubscriptionPackageIdentifier = 'monthly';
