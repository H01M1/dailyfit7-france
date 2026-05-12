type ExpoPublicEnv = {
  EXPO_PUBLIC_SUPABASE_URL?: string;
  EXPO_PUBLIC_SUPABASE_ANON_KEY?: string;
  EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?: string;
  EXPO_PUBLIC_REVENUECAT_PROJECT_ID?: string;
  EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID?: string;
  EXPO_PUBLIC_ADMOB_IOS_APP_ID?: string;
  EXPO_PUBLIC_ADS_ENABLED?: string;
};

declare const process: {
  env: ExpoPublicEnv;
};

function readEnvValue(key: keyof ExpoPublicEnv) {
  return process.env[key]?.trim() ?? '';
}

export const environment = {
  supabaseUrl: readEnvValue('EXPO_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: readEnvValue('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  revenueCatIosApiKey: readEnvValue('EXPO_PUBLIC_REVENUECAT_IOS_API_KEY'),
  revenueCatProjectId: readEnvValue('EXPO_PUBLIC_REVENUECAT_PROJECT_ID'),
  admobIosBannerUnitId: readEnvValue('EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID'),
  admobIosAppId: readEnvValue('EXPO_PUBLIC_ADMOB_IOS_APP_ID'),
  adsEnabled: readEnvValue('EXPO_PUBLIC_ADS_ENABLED'),
} as const;

export const isSupabaseConfigured =
  environment.supabaseUrl.length > 0 && environment.supabaseAnonKey.length > 0;
