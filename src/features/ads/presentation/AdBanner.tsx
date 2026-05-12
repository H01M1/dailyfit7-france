import { adFeatureFlags } from '../application/adFeatureFlags';
import { canShowHomeBannerAd } from '../application/adVisibility';
import { useMockAdConsent } from '../application/MockAdConsentProvider';
import { getAdRequestOptions, getBannerAdUnitId } from '../infrastructure/adMobService';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import { MockAdMobBanner } from './MockAdMobBanner';

export function AdBanner() {
  const { adConsentStatus } = useMockAdConsent();
  const { isPro } = useProAccess();

  const shouldShowBanner = canShowHomeBannerAd({
    adConsentStatus,
    isPro,
    allowHomeBannerForProUsers: adFeatureFlags.allowHomeBannerForProUsers,
  });

  if (!shouldShowBanner) {
    return null;
  }

  const adRequestOptions = getAdRequestOptions(adConsentStatus);

  // Production integration: replace this banner after Google UMP consent is implemented.
  return (
    <MockAdMobBanner
      adUnitId={getBannerAdUnitId()}
      requestNonPersonalizedAdsOnly={adRequestOptions.requestNonPersonalizedAdsOnly}
    />
  );
}
