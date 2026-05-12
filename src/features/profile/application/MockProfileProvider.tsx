import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useMockAuth } from '../../auth/application/MockAuthProvider';
import type { UserProfile } from '../domain/profile';
import {
  loadUserProfileFromSupabase,
  upsertUserProfileToSupabase,
} from '../infrastructure/supabaseProfileService';

type MockProfileContextValue = {
  isProfileLoading: boolean;
  profile: UserProfile | null;
  profileSyncError: string | null;
  saveProfile: (profile: UserProfile) => Promise<{ savedRemotely: boolean }>;
};

const MockProfileContext = createContext<MockProfileContextValue | undefined>(undefined);

export function MockProfileProvider({ children }: { children: ReactNode }) {
  const { isRestoringSession, user } = useMockAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      if (isRestoringSession) {
        return;
      }

      if (!user?.id || user.id.startsWith('local-')) {
        setIsProfileLoading(false);
        return;
      }

      setIsProfileLoading(true);
      setProfileSyncError(null);

      try {
        const remoteProfile = await loadUserProfileFromSupabase(user.id);

        if (!mounted) {
          return;
        }

        if (remoteProfile) {
          setProfile(remoteProfile);
        }
      } catch {
        if (mounted) {
          setProfileSyncError('profileLoadFailed');
        }
      } finally {
        if (mounted) {
          setIsProfileLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      mounted = false;
    };
  }, [isRestoringSession, user?.id]);

  async function saveProfile(profileToSave: UserProfile) {
    setProfile(profileToSave);
    setProfileSyncError(null);

    if (!user?.id || user.id.startsWith('local-')) {
      return { savedRemotely: false };
    }

    try {
      return await upsertUserProfileToSupabase(user.id, profileToSave);
    } catch {
      setProfileSyncError('profileSaveFailed');
      return { savedRemotely: false };
    }
  }

  const value = useMemo<MockProfileContextValue>(
    () => ({
      isProfileLoading,
      profile,
      profileSyncError,
      saveProfile,
    }),
    [isProfileLoading, profile, profileSyncError, user?.id],
  );

  return <MockProfileContext.Provider value={value}>{children}</MockProfileContext.Provider>;
}

export function useMockProfile() {
  const context = useContext(MockProfileContext);

  if (!context) {
    throw new Error('useMockProfile must be used within MockProfileProvider');
  }

  return context;
}
