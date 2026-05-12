import type { AdConsentStatus } from '../domain/adConsent';

let mockConsentStatus: AdConsentStatus = 'unknown';

export async function initializeConsent() {
  return {
    isMock: true,
    status: mockConsentStatus,
  };
}

export async function requestConsentInfo() {
  return {
    isMock: true,
    status: mockConsentStatus,
    formRequired: mockConsentStatus === 'unknown',
  };
}

export async function showConsentFormIfRequired() {
  return {
    shown: mockConsentStatus === 'unknown',
    status: mockConsentStatus,
  };
}

export function getAdConsentStatus() {
  return mockConsentStatus;
}

export function canShowPersonalizedAds(status: AdConsentStatus = mockConsentStatus) {
  return status === 'personalized';
}

export function canShowNonPersonalizedAds(status: AdConsentStatus = mockConsentStatus) {
  return status === 'personalized' || status === 'nonPersonalized';
}

export function setMockAdConsentStatus(status: AdConsentStatus) {
  mockConsentStatus = status;
}

export function resetConsentForTesting() {
  mockConsentStatus = 'unknown';
  return mockConsentStatus;
}
