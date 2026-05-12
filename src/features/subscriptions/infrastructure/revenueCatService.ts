import { environment } from '../../../infrastructure/config/environment';
import {
  defaultSubscriptionPackageIdentifier,
  revenueCatEntitlementId,
  subscriptionProducts,
} from '../config/subscriptionConfig';
import type { SubscriptionPackageIdentifier } from '../domain/subscription';

export type RevenueCatOffering = {
  identifier: 'default';
  availablePackages: typeof subscriptionProducts;
};

export type RevenueCatCustomerInfo = {
  activeEntitlements: string[];
  activePackageIdentifier?: SubscriptionPackageIdentifier;
  isMock: true;
};

const mockCustomerInfo: RevenueCatCustomerInfo = {
  activeEntitlements: [],
  isMock: true,
};

export async function initializeRevenueCat() {
  return {
    isMock: true,
    iosApiKeyPresent: environment.revenueCatIosApiKey.length > 0,
    projectIdPresent: environment.revenueCatProjectId.length > 0,
  };
}

export async function getOfferings(): Promise<RevenueCatOffering> {
  return {
    identifier: 'default',
    availablePackages: subscriptionProducts,
  };
}

export async function purchasePackage(
  packageIdentifier: SubscriptionPackageIdentifier = defaultSubscriptionPackageIdentifier,
): Promise<RevenueCatCustomerInfo> {
  mockCustomerInfo.activePackageIdentifier = packageIdentifier;
  mockCustomerInfo.activeEntitlements = [revenueCatEntitlementId];

  return { ...mockCustomerInfo };
}

export async function restorePurchases(): Promise<RevenueCatCustomerInfo> {
  return { ...mockCustomerInfo };
}

export async function getCustomerInfo(): Promise<RevenueCatCustomerInfo> {
  return { ...mockCustomerInfo };
}

export function isProEntitled(customerInfo: RevenueCatCustomerInfo = mockCustomerInfo) {
  return customerInfo.activeEntitlements.includes(revenueCatEntitlementId);
}
