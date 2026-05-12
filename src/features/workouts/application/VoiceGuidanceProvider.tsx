import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type VoiceGuidanceContextValue = {
  isBgmEnabled: boolean;
  isVoiceGuidanceEnabled: boolean;
  setBgmEnabled: (enabled: boolean) => void;
  setVoiceGuidanceEnabled: (enabled: boolean) => void;
  toggleBgm: () => void;
  toggleVoiceGuidance: () => void;
};

const VoiceGuidanceContext = createContext<VoiceGuidanceContextValue | undefined>(undefined);

export function VoiceGuidanceProvider({ children }: { children: ReactNode }) {
  const [isBgmEnabled, setBgmEnabled] = useState(false);
  const [isVoiceGuidanceEnabled, setVoiceGuidanceEnabled] = useState(true);

  const value = useMemo<VoiceGuidanceContextValue>(
    () => ({
      isBgmEnabled,
      isVoiceGuidanceEnabled,
      setBgmEnabled,
      setVoiceGuidanceEnabled,
      toggleBgm: () => setBgmEnabled((current) => !current),
      toggleVoiceGuidance: () => setVoiceGuidanceEnabled((current) => !current),
    }),
    [isBgmEnabled, isVoiceGuidanceEnabled],
  );

  return <VoiceGuidanceContext.Provider value={value}>{children}</VoiceGuidanceContext.Provider>;
}

export function useVoiceGuidance() {
  const context = useContext(VoiceGuidanceContext);

  if (!context) {
    throw new Error('useVoiceGuidance must be used within VoiceGuidanceProvider');
  }

  return context;
}
