import { shouldShowHomeBanner } from '../infrastructure/adMobService';
import type { AdConsentStatus } from '../domain/adConsent';

type CanShowHomeBannerParams = {
  adConsentStatus: AdConsentStatus;
  isPro: boolean;
  allowHomeBannerForProUsers: boolean;
};

export function canShowHomeBannerAd({
  adConsentStatus,
  isPro,
  allowHomeBannerForProUsers: _allowHomeBannerForProUsers,
}: CanShowHomeBannerParams) {
  return shouldShowHomeBanner({ adConsentStatus, isPro });
}
