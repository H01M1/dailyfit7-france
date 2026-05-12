import { adsConfig } from '../config/adsConfig';
import type { AdConsentStatus } from '../domain/adConsent';
import {
  canShowNonPersonalizedAds,
  canShowPersonalizedAds,
  getAdConsentStatus,
} from './googleUmpConsentService';

type HomeBannerParams = {
  adConsentStatus?: AdConsentStatus;
  isPro: boolean;
};

export async function initializeAds() {
  return {
    isMock: true,
    adsEnabled: adsConfig.adsEnabled,
    appIdPresent: adsConfig.iosAppId.length > 0,
    bannerAdUnitIdPresent: adsConfig.iosBannerAdUnitId.length > 0,
  };
}

export function shouldShowHomeBanner({ adConsentStatus = getAdConsentStatus(), isPro }: HomeBannerParams) {
  if (!adsConfig.adsEnabled) {
    return false;
  }

  if (isPro && !adsConfig.allowHomeBannerForProUsers) {
    return false;
  }

  return canShowNonPersonalizedAds(adConsentStatus);
}

export function getBannerAdUnitId() {
  return adsConfig.iosBannerAdUnitId;
}

export function getAdRequestOptions(adConsentStatus: AdConsentStatus = getAdConsentStatus()) {
  return {
    requestNonPersonalizedAdsOnly: !canShowPersonalizedAds(adConsentStatus),
  };
}
