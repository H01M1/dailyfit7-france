import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator } from './navigation/RootNavigator';
import { MockAdConsentProvider } from '../features/ads/application/MockAdConsentProvider';
import { MockAuthProvider } from '../features/auth/application/MockAuthProvider';
import { MockProfileProvider } from '../features/profile/application/MockProfileProvider';
import { ProgressProvider } from '../features/progress/application/ProgressProvider';
import { RewardsProvider } from '../features/rewards/application/RewardsProvider';
import { MockSubscriptionProvider } from '../features/subscriptions/application/MockSubscriptionProvider';
import { CameraBonusProvider } from '../features/workouts/application/CameraBonusProvider';
import { VoiceGuidanceProvider } from '../features/workouts/application/VoiceGuidanceProvider';
import { I18nProvider } from '../i18n/I18nProvider';
import { navigationTheme } from '../theme/navigationTheme';
import { appTheme } from '../theme/theme';

export function AppRoot() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <MockAuthProvider>
          <MockProfileProvider>
            <MockAdConsentProvider>
              <MockSubscriptionProvider>
                <RewardsProvider>
                  <ProgressProvider>
                    <CameraBonusProvider>
                      <VoiceGuidanceProvider>
                        <NavigationContainer theme={navigationTheme}>
                          <StatusBar style="dark" backgroundColor={appTheme.colors.background} />
                          <RootNavigator />
                        </NavigationContainer>
                      </VoiceGuidanceProvider>
                    </CameraBonusProvider>
                  </ProgressProvider>
                </RewardsProvider>
              </MockSubscriptionProvider>
            </MockAdConsentProvider>
          </MockProfileProvider>
        </MockAuthProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
