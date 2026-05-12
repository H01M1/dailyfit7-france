import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  getSession,
  signOut as signOutFromSupabase,
  subscribeToAuthStateChanges,
} from '../infrastructure/supabaseAuthService';

type MockUser = {
  email: string;
  id?: string;
};

type MockAuthContextValue = {
  isRestoringSession: boolean;
  restoredSessionAvailable: boolean;
  signInWithEmail: (email: string, id?: string) => void;
  signOut: () => Promise<void>;
  user: MockUser | null;
};

const MockAuthContext = createContext<MockAuthContextValue | undefined>(undefined);

export function MockAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [restoredSessionAvailable, setRestoredSessionAvailable] = useState(false);

  useEffect(() => {
    let isMounted = true;

    function applySession(session: Awaited<ReturnType<typeof getSession>>, restored: boolean) {
      if (!isMounted) {
        return;
      }

      if (session) {
        setUser({
          email: session.user.email,
          id: session.user.id,
        });
        setRestoredSessionAvailable(restored);
        return;
      }

      setUser(null);
      setRestoredSessionAvailable(false);
    }

    async function restoreSession() {
      const session = await getSession();

      if (!isMounted) {
        return;
      }

      applySession(session, Boolean(session));
      setIsRestoringSession(false);
    }

    void restoreSession();

    const unsubscribe = subscribeToAuthStateChanges((event, session) => {
      if (!isMounted) {
        return;
      }

      if (event === 'SIGNED_OUT') {
        applySession(null, false);
        setIsRestoringSession(false);
        return;
      }

      if (session) {
        applySession(session, event === 'INITIAL_SESSION');
      }

      setIsRestoringSession(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo<MockAuthContextValue>(
    () => ({
      isRestoringSession,
      restoredSessionAvailable,
      signInWithEmail: (email, id) => {
        setRestoredSessionAvailable(false);
        setUser({ email, id });
      },
      signOut: async () => {
        await signOutFromSupabase();
        setRestoredSessionAvailable(false);
        setUser(null);
      },
      user,
    }),
    [isRestoringSession, restoredSessionAvailable, user],
  );

  return <MockAuthContext.Provider value={value}>{children}</MockAuthContext.Provider>;
}

export function useMockAuth() {
  const context = useContext(MockAuthContext);

  if (!context) {
    throw new Error('useMockAuth must be used within MockAuthProvider');
  }

  return context;
}
