import { adsConfig } from '../config/adsConfig';

export const adFeatureFlags = {
  allowHomeBannerForProUsers: adsConfig.allowHomeBannerForProUsers,
} as const;
