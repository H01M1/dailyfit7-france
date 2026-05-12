import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  Progress: undefined;
  Collection: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  LanguageSelection: undefined;
  OnboardingWelcome: undefined;
  MedicalDisclaimer: undefined;
  GdprConsent: undefined;
  AdConsent: { nextRoute?: 'EmailAuth' } | undefined;
  AdPreferences: undefined;
  CameraConsent: undefined;
  EmailAuth: undefined;
  AccountDeletion: undefined;
  ProfileSetup: undefined;
  EditProfile: undefined;
  Feedback: undefined;
  PrivacyPolicy: undefined;
  Terms: undefined;
  DataPrivacy: undefined;
  WeeklyBodyCheck: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProgressDetails: undefined;
  ProgressCharts: undefined;
  ProHub: undefined;
  SevenDayPlan: undefined;
  Paywall: { workoutId?: string } | undefined;
  CategoryWorkouts: { category: import('../../features/workouts/domain/workout').WorkoutCategory | 'all' };
  WorkoutDetail: { workoutId: string };
  CameraCheck: { workoutId: string };
  WorkoutTimer: { workoutId: string };
  WorkoutCompletion: { workoutId: string };
};
