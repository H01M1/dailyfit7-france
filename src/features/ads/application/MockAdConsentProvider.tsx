import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AdConsentStatus } from '../domain/adConsent';
import {
  resetConsentForTesting,
  setMockAdConsentStatus,
} from '../infrastructure/googleUmpConsentService';

type MockAdConsentContextValue = {
  adConsentStatus: AdConsentStatus;
  isAdConsentLoaded: boolean;
  grantAdConsent: () => void;
  useNonPersonalizedAds: () => void;
  declineAdConsent: () => void;
  resetAdConsentForTesting: () => void;
};

const MockAdConsentContext = createContext<MockAdConsentContextValue | undefined>(undefined);
const AD_CONSENT_STORAGE_KEY = 'dailyfit7.adConsentStatus';

function isStoredAdConsentStatus(value: string | null): value is AdConsentStatus {
  return value === 'personalized' || value === 'nonPersonalized' || value === 'declined';
}

export function MockAdConsentProvider({ children }: { children: ReactNode }) {
  const [adConsentStatus, setAdConsentStatus] = useState<AdConsentStatus>('unknown');
  const [isAdConsentLoaded, setIsAdConsentLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function restoreConsent() {
      try {
        const storedStatus = await AsyncStorage.getItem(AD_CONSENT_STORAGE_KEY);

        if (!mounted) {
          return;
        }

        if (isStoredAdConsentStatus(storedStatus)) {
          setMockAdConsentStatus(storedStatus);
          setAdConsentStatus(storedStatus);
        }
      } catch (error) {
        console.warn('[Ads] Unable to restore local ad consent choice', error);
      } finally {
        if (mounted) {
          setIsAdConsentLoaded(true);
        }
      }
    }

    void restoreConsent();

    return () => {
      mounted = false;
    };
  }, []);

  async function saveConsentStatus(status: AdConsentStatus) {
    setMockAdConsentStatus(status);
    setAdConsentStatus(status);

    try {
      if (status === 'unknown') {
        await AsyncStorage.removeItem(AD_CONSENT_STORAGE_KEY);
        return;
      }

      await AsyncStorage.setItem(AD_CONSENT_STORAGE_KEY, status);
    } catch (error) {
      console.warn('[Ads] Unable to save local ad consent choice', error);
    }
  }

  const value = useMemo<MockAdConsentContextValue>(
    () => ({
      adConsentStatus,
      isAdConsentLoaded,
      grantAdConsent: () => {
        void saveConsentStatus('personalized');
      },
      useNonPersonalizedAds: () => {
        void saveConsentStatus('nonPersonalized');
      },
      declineAdConsent: () => {
        void saveConsentStatus('declined');
      },
      resetAdConsentForTesting: () => {
        const resetStatus = resetConsentForTesting();
        void saveConsentStatus(resetStatus);
      },
    }),
    [adConsentStatus, isAdConsentLoaded],
  );

  return (
    <MockAdConsentContext.Provider value={value}>{children}</MockAdConsentContext.Provider>
  );
}

export function useMockAdConsent() {
  const context = useContext(MockAdConsentContext);

  if (!context) {
    throw new Error('useMockAdConsent must be used within MockAdConsentProvider');
  }

  return context;
}
