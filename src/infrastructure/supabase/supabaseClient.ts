import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabaseConfig } from './supabaseConfig';

export type SupabaseClientMode = 'mock' | 'configured';

export type SupabaseClientState = {
  anonKeyPresent: boolean;
  client: SupabaseClient | null;
  mode: SupabaseClientMode;
  url: string | null;
};

let cachedClientState: SupabaseClientState | null = null;

export function getSupabaseClientState(): SupabaseClientState {
  if (cachedClientState) {
    return cachedClientState;
  }

  if (!supabaseConfig.isConfigured) {
    cachedClientState = {
      anonKeyPresent: false,
      client: null,
      mode: 'mock',
      url: null,
    };
    return cachedClientState;
  }

  // Use only the public anon key in the Expo app. Service-role keys must stay server-side.
  cachedClientState = {
    anonKeyPresent: supabaseConfig.anonKey.length > 0,
    client: createClient(supabaseConfig.url, supabaseConfig.anonKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: false,
        persistSession: true,
        storage: AsyncStorage,
      },
    }),
    mode: 'configured',
    url: supabaseConfig.url,
  };

  return cachedClientState;
}

export function getSupabaseClient() {
  return getSupabaseClientState().client;
}

export const supabaseClientState = getSupabaseClientState();

// Backward-compatible alias while auth remains on local fallback.
export const supabaseClientPlaceholder = supabaseClientState;
