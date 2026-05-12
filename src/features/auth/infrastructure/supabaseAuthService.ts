import { getSupabaseClientState } from '../../../infrastructure/supabase/supabaseClient';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

export type SupabaseAuthUser = {
  email: string;
  id: string;
};

export type SupabaseAuthSession = {
  accessToken: string;
  isMock: boolean;
  user: SupabaseAuthUser;
};

export type EmailAuthResult = {
  emailSent: boolean;
  mode: 'mock' | 'supabase';
  session: SupabaseAuthSession | null;
};

export type AppleAuthResult = {
  mode: 'supabase';
  session: SupabaseAuthSession;
};

export type AuthStateChangeHandler = (
  event: AuthChangeEvent | 'MOCK_INITIAL_SESSION',
  session: SupabaseAuthSession | null,
) => void;

let currentMockSession: SupabaseAuthSession | null = null;

function createMockUser(email: string): SupabaseAuthUser {
  return {
    email,
    id: `local-${email.toLowerCase()}`,
  };
}

function createMockSession(email: string): SupabaseAuthSession {
  return {
    accessToken: 'local-session',
    isMock: true,
    user: createMockUser(email),
  };
}

function toAuthSession(session: Session): SupabaseAuthSession {
  return {
    accessToken: session.access_token,
    isMock: false,
    user: {
      email: session.user.email ?? '',
      id: session.user.id,
    },
  };
}

export async function initializeSupabase() {
  const state = getSupabaseClientState();
  console.log(`[Auth] ${state.mode === 'configured' ? 'Supabase auth mode active' : 'Mock auth mode active'}`);

  return {
    isConfigured: state.mode === 'configured',
    mode: state.mode,
  } as const;
}

export async function signUpWithEmail(email: string, password?: string): Promise<EmailAuthResult> {
  const state = getSupabaseClientState();

  if (!state.client) {
    currentMockSession = createMockSession(email);
    console.log('[Auth] mock email sign-up success');
    return {
      emailSent: false,
      mode: 'mock',
      session: currentMockSession,
    };
  }

  if (!password) {
    return signInWithEmail(email);
  }

  const { data, error } = await state.client.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.log(`[Auth] Supabase sign-up failure: ${error.message}`);
    throw error;
  }

  // TODO before production:
  // - Enable Sign in with Apple.
  // - Configure Supabase Apple provider.
  // - Configure Expo / EAS / Apple Developer settings.
  // - Configure email confirmation deep linking if email confirmation remains enabled.
  console.log('[Auth] Supabase sign-up success');
  return {
    emailSent: !data.session,
    mode: 'supabase',
    session: data.session ? toAuthSession(data.session) : null,
  };
}

export async function signInWithEmail(email: string, password?: string): Promise<EmailAuthResult> {
  const state = getSupabaseClientState();

  if (!state.client) {
    currentMockSession = createMockSession(email);
    console.log('[Auth] mock email sign-in success');
    return {
      emailSent: false,
      mode: 'mock',
      session: currentMockSession,
    };
  }

  if (password) {
    const { data, error } = await state.client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log(`[Auth] Supabase password sign-in failure: ${error.message}`);
      throw error;
    }

    console.log('[Auth] Supabase password sign-in success');
    return {
      emailSent: false,
      mode: 'supabase',
      session: data.session ? toAuthSession(data.session) : null,
    };
  }

  const { error } = await state.client.auth.signInWithOtp({
    email,
  });

  if (error) {
    console.log(`[Auth] Supabase email auth failure: ${error.message}`);
    throw error;
  }

  console.log('[Auth] Supabase email OTP sent');
  return {
    emailSent: true,
    mode: 'supabase',
    session: null,
  };
}

export async function signInWithAppleIdentityToken(identityToken: string): Promise<AppleAuthResult> {
  const state = getSupabaseClientState();

  if (!state.client) {
    throw new Error('Supabase is required for Sign in with Apple.');
  }

  const { data, error } = await state.client.auth.signInWithIdToken({
    provider: 'apple',
    token: identityToken,
  });

  if (error) {
    console.log(`[Auth] Supabase Apple sign-in failure: ${error.message}`);
    throw error;
  }

  if (!data.session) {
    throw new Error('Apple sign-in did not return a Supabase session.');
  }

  console.log('[Auth] Supabase Apple sign-in success');
  return {
    mode: 'supabase',
    session: toAuthSession(data.session),
  };
}

export async function signOut() {
  const state = getSupabaseClientState();
  currentMockSession = null;

  if (state.client) {
    const { error } = await state.client.auth.signOut();
    if (error) {
      console.log(`[Auth] Supabase sign-out failure: ${error.message}`);
      throw error;
    }
  }

  console.log('[Auth] signed out');
}

export function subscribeToAuthStateChanges(handler: AuthStateChangeHandler) {
  const state = getSupabaseClientState();

  if (!state.client) {
    handler('MOCK_INITIAL_SESSION', currentMockSession);
    return () => undefined;
  }

  const { data } = state.client.auth.onAuthStateChange((event, session) => {
    console.log(`[Auth] Supabase auth state changed: ${event}`);
    handler(event, session ? toAuthSession(session) : null);
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

export async function getCurrentUser(): Promise<SupabaseAuthUser | null> {
  const session = await getSession();
  return session?.user ?? null;
}

export async function getSession(): Promise<SupabaseAuthSession | null> {
  const state = getSupabaseClientState();

  if (!state.client) {
    return currentMockSession;
  }

  const { data, error } = await state.client.auth.getSession();

  if (error) {
    console.log(`[Auth] Supabase session restore failure: ${error.message}`);
    return null;
  }

  if (!data.session) {
    console.log('[Auth] no Supabase session found');
    return null;
  }

  console.log('[Auth] Supabase session restored');
  return toAuthSession(data.session);
}

export async function deleteAccount() {
  return {
    completed: false,
    requiresServerAction: true,
  } as const;
}
