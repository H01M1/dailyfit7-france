import { environment } from '../../../infrastructure/config/environment';

function readAdsEnabled(value: string) {
  return value.toLowerCase() !== 'false';
}

export const adsConfig = {
  iosBannerAdUnitId: environment.admobIosBannerUnitId,
  iosAppId: environment.admobIosAppId,
  adsEnabled: readAdsEnabled(environment.adsEnabled),
  allowHomeBannerForProUsers: false,
} as const;
