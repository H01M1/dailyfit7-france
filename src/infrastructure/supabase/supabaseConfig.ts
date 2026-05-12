import { environment, isSupabaseConfigured } from '../config/environment';

export const supabaseConfig = {
  url: environment.supabaseUrl,
  anonKey: environment.supabaseAnonKey,
  isConfigured: isSupabaseConfigured,
} as const;
