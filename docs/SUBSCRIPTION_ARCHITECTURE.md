# DailyFit7 France Subscription Architecture

This is preparation for future App Store subscriptions. Real App Store purchases are not connected yet.

## Current Source of Truth

- Development subscription state lives in `MockSubscriptionProvider`.
- Pro access checks are centralized in `useProAccess`.
- Mock purchases still update local Pro state through the Paywall.

## Current Pro Gates

- Unlimited workouts: `useProAccess().canStartWorkoutToday`
- 7-Day Plan: `useProAccess().canUseSevenDayPlan`
- Calm BGM full library: `useProAccess().bgmLibraryAccess`
  - Free: `basic` library, 1 track
  - Pro: `full` library, 5-track random playback
- Progress Charts and Weekly Advice: `useProAccess().canUseProgressCharts`
- Ad-free behavior if ads are enabled later: `useProAccess().isPro`

The current MVP Pro Hub should only advertise implemented Pro value: unlimited workouts, 7-Day Plan, 5-track Calm BGM, Progress Charts, and Weekly Advice.

## Free Access

Free users keep access to:

- Home
- Exercise category flow
- Profile
- Settings
- Feedback
- Basic graph and score
- Basic BGM track
- 1 completed workout per local day

## Before Real App Store Subscriptions

- Add real App Store purchase integration or RevenueCat SDK.
- Replace mock Pro state in `MockSubscriptionProvider` with verified entitlement state.
- Keep feature checks routed through `useProAccess`.
- Restore purchases from the App Store provider.
- Persist subscription status safely and refresh it on app launch.
- Confirm no service role keys or purchase secrets are included in the app.
