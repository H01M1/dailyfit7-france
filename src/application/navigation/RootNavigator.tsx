import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { MainTabParamList, RootStackParamList } from './routes';
import { AdConsentScreen } from '../../features/ads/presentation/AdConsentScreen';
import { AdPreferencesScreen } from '../../features/ads/presentation/AdPreferencesScreen';
import { useMockAdConsent } from '../../features/ads/application/MockAdConsentProvider';
import { AccountDeletionScreen } from '../../features/auth/presentation/AccountDeletionScreen';
import { EmailAuthScreen } from '../../features/auth/presentation/EmailAuthScreen';
import { useMockAuth } from '../../features/auth/application/MockAuthProvider';
import { GdprConsentScreen } from '../../features/consent/presentation/GdprConsentScreen';
import { CameraConsentScreen } from '../../features/workouts/presentation/CameraConsentScreen';
import { CameraCheckScreen } from '../../features/workouts/presentation/CameraCheckScreen';
import { MedicalDisclaimerScreen } from '../../features/consent/presentation/MedicalDisclaimerScreen';
import { LanguageSelectionScreen } from '../../features/onboarding/presentation/LanguageSelectionScreen';
import { OnboardingWelcomeScreen } from '../../features/onboarding/presentation/OnboardingWelcomeScreen';
import { FeedbackScreen } from '../../features/feedback/presentation/FeedbackScreen';
import { DataPrivacyScreen, PrivacyPolicyScreen, TermsScreen } from '../../features/legal/presentation/LegalScreens';
import { useMockProfile } from '../../features/profile/application/MockProfileProvider';
import { ProfileScreen } from '../../features/profile/presentation/ProfileScreen';
import { ProfileSetupScreen } from '../../features/profile/presentation/ProfileSetupScreen';
import { ProgressDetailsScreen } from '../../features/progress/presentation/ProgressDetailsScreen';
import { ProgressChartsScreen } from '../../features/progress/presentation/ProgressChartsScreen';
import { ProgressScreen } from '../../features/progress/presentation/ProgressScreen';
import { CollectionScreen } from '../../features/rewards/presentation/CollectionScreen';
import { WeeklyBodyCheckScreen } from '../../features/rewards/presentation/WeeklyBodyCheckScreen';
import { SettingsScreen } from '../../features/settings/presentation/SettingsScreen';
import { PaywallScreen } from '../../features/subscriptions/presentation/PaywallScreen';
import { ProHubScreen } from '../../features/subscriptions/presentation/ProHubScreen';
import { SevenDayPlanScreen } from '../../features/plans/presentation/SevenDayPlanScreen';
import { WorkoutCompletionScreen } from '../../features/workouts/presentation/WorkoutCompletionScreen';
import { CategoryWorkoutsScreen } from '../../features/workouts/presentation/CategoryWorkoutsScreen';
import { WorkoutDetailScreen } from '../../features/workouts/presentation/WorkoutDetailScreen';
import { WorkoutTimerScreen } from '../../features/workouts/presentation/WorkoutTimerScreen';
import { WorkoutsScreen } from '../../features/workouts/presentation/WorkoutsScreen';
import { useI18n } from '../../i18n/I18nProvider';
import { appTheme } from '../../theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { t } = useI18n();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.colors.background },
        headerTitleStyle: appTheme.typography.header,
        headerTintColor: appTheme.colors.text,
        tabBarActiveTintColor: appTheme.colors.primaryStrong,
        tabBarInactiveTintColor: appTheme.colors.mutedText,
        tabBarLabelStyle: {
          ...appTheme.typography.tabLabel,
          fontSize: 12,
          lineHeight: 16,
          paddingTop: 2,
        },
        tabBarStyle: {
          backgroundColor: appTheme.colors.surface,
          borderTopColor: appTheme.colors.border,
          minHeight: 82,
          paddingBottom: 12,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="Home"
        component={WorkoutsScreen}
        options={{
          title: t('tabs.home'),
          tabBarAccessibilityLabel: t('tabs.home'),
        }}
      />
      <Tabs.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          title: t('tabs.progress'),
          tabBarAccessibilityLabel: t('tabs.progress'),
        }}
      />
      <Tabs.Screen
        name="Collection"
        component={CollectionScreen}
        options={{
          title: t('tabs.collection'),
          tabBarAccessibilityLabel: t('tabs.collection'),
        }}
      />
      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: t('tabs.profile'),
          tabBarAccessibilityLabel: t('tabs.profile'),
        }}
      />
      <Tabs.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: t('tabs.settings'),
          tabBarAccessibilityLabel: t('tabs.settings'),
        }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { isRestoringSession, restoredSessionAvailable, user } = useMockAuth();
  const { adConsentStatus, isAdConsentLoaded } = useMockAdConsent();
  const { isProfileLoading, profile } = useMockProfile();
  const { locale } = useI18n();
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [hasCompletedProfileSetup, setHasCompletedProfileSetup] = useState(false);
  const isSetupComplete = Boolean(user) && hasCompletedOnboarding && hasCompletedProfileSetup;
  const needsAdConsent = adConsentStatus === 'unknown';

  useEffect(() => {
    if (user && restoredSessionAvailable) {
      setHasCompletedOnboarding(true);
      setHasCompletedProfileSetup(Boolean(profile));
    }
  }, [profile, restoredSessionAvailable, user]);

  if (isRestoringSession || !isAdConsentLoaded || isProfileLoading) {
    return <StartupLoading locale={locale} />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: isSetupComplete,
      }}
    >
      {!isSetupComplete && needsAdConsent ? (
        <Stack.Group navigationKey="setup-ad-consent">
          <Stack.Screen name="AdConsent" component={AdConsentScreen} />
        </Stack.Group>
      ) : isSetupComplete && needsAdConsent ? (
        <Stack.Group navigationKey="main-ad-consent">
          <Stack.Screen name="AdConsent" component={AdConsentScreen} />
        </Stack.Group>
      ) : isSetupComplete ? (
        <Stack.Group navigationKey="main">
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="EditProfile">
            {(props) => <ProfileSetupScreen {...props} isEditing />}
          </Stack.Screen>
          <Stack.Screen name="Feedback" component={FeedbackScreen} />
          <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
          <Stack.Screen name="Terms" component={TermsScreen} />
          <Stack.Screen name="DataPrivacy" component={DataPrivacyScreen} />
          <Stack.Screen name="ProgressDetails" component={ProgressDetailsScreen} />
          <Stack.Screen name="ProgressCharts" component={ProgressChartsScreen} />
          <Stack.Screen name="WeeklyBodyCheck" component={WeeklyBodyCheckScreen} />
          <Stack.Screen name="AdPreferences" component={AdPreferencesScreen} />
          <Stack.Screen name="AdConsent" component={AdConsentScreen} />
          <Stack.Screen name="AccountDeletion" component={AccountDeletionScreen} />
          <Stack.Screen name="CameraConsent" component={CameraConsentScreen} />
          <Stack.Screen name="Paywall" component={PaywallScreen} />
          <Stack.Screen name="ProHub" component={ProHubScreen} />
          <Stack.Screen name="SevenDayPlan" component={SevenDayPlanScreen} />
          <Stack.Screen name="CategoryWorkouts" component={CategoryWorkoutsScreen} />
          <Stack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} />
          <Stack.Screen name="CameraCheck" component={CameraCheckScreen} />
          <Stack.Screen name="WorkoutTimer" component={WorkoutTimerScreen} />
          <Stack.Screen name="WorkoutCompletion" component={WorkoutCompletionScreen} />
        </Stack.Group>
      ) : (
        <Stack.Group navigationKey="setup">
          <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
          <Stack.Screen name="OnboardingWelcome" component={OnboardingWelcomeScreen} />
          <Stack.Screen name="MedicalDisclaimer" component={MedicalDisclaimerScreen} />
          <Stack.Screen name="GdprConsent" component={GdprConsentScreen} />
          <Stack.Screen name="AdConsent" component={AdConsentScreen} />
          <Stack.Screen name="EmailAuth" component={EmailAuthScreen} />
          <Stack.Screen name="ProfileSetup">
            {(props) => (
              <ProfileSetupScreen
                {...props}
                onComplete={() => {
                  setHasCompletedOnboarding(true);
                  setHasCompletedProfileSetup(true);
                }}
              />
            )}
          </Stack.Screen>
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}

function StartupLoading({ locale }: { locale: 'fr' | 'en' | 'ja' }) {
  const label =
    locale === 'fr' ? 'Chargement...' : locale === 'ja' ? '読み込み中...' : 'Loading...';

  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator color={appTheme.colors.primaryStrong} size="large" />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    flex: 1,
    gap: appTheme.spacing.md,
    justifyContent: 'center',
    padding: appTheme.spacing.lg,
  },
  loadingText: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 28,
  },
});
