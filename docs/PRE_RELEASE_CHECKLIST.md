# DailyFit7 France Pre-Release Checklist

Use this before TestFlight and App Store review. Keep this checklist focused on the France MVP.

## 1. Auth

- Verify email/password sign up works with development email confirmation disabled.
- Verify email/password sign in works for an existing Supabase user.
- Verify sign out clears the local Supabase session and returns to auth flow.
- Verify app restart keeps a signed-in user signed in.
- Verify app restart keeps a signed-out user signed out.
- Confirm no service-role key is present in app code, `.env.local`, or Expo public variables.
- Confirm production TODO remains visible for Sign in with Apple and email confirmation deep linking.

## 2. Profile Sync

- Complete profile setup for a new signed-in user.
- Confirm `users_profile` receives `user_id`, age, sex, weight, height_cm, goal, comfort_level, mobility_level, preferred_daily_time.
- Restart the app and confirm the profile loads from Supabase.
- Edit the profile from the Profile tab and confirm Supabase updates the same row.
- Confirm local fallback still works when signed out or Supabase is unavailable.
- Confirm BMI stays local and appears only on Review Profile and Profile screens.

## 3. Workout Sync

- Complete a beginner workout and confirm local score increases by +5.
- Complete an intermediate workout and confirm local score increases by +6.
- Confirm `workout_sessions` receives user_id, local_workout_id or workout_id, duration_seconds, points, source, completed_at.
- Confirm `user_category_scores` updates the seven metrics.
- Confirm `score_history` receives the completed category and change amount.
- Confirm completion screen remains fast if Supabase is slow or offline.
- Confirm duplicate completion rows are not created by screen re-render.

## 4. Feedback Sync

- Submit each feedback type: Suggestion, Technical issue, Usability difficulty, Other.
- Confirm `feedback_submissions` receives type, message, created_at, platform, and app_version if available.
- Confirm signed-in feedback includes user_id.
- Confirm signed-out feedback works if `user_id` is nullable.
- If schema requires user_id, confirm a gentle sign-in message appears.
- Confirm feedback does not include profile fields automatically.

## 5. Free / Pro Behavior

- As Free, complete one workout today.
- As Free, try to start a second workout and confirm upgrade prompt or Paywall appears.
- Confirm Free users can still view Home, Profile, Settings, and Progress.
- As Pro, complete multiple workouts in one day.
- Confirm Pro Hub, 7-Day Plan, Progress Charts, Weekly Advice, unlimited workouts, and 5-track BGM access are available to Pro.
- Confirm no real App Store purchase flow is enabled until RevenueCat/App Store setup is complete.

## 6. Ad / Privacy Consent

- Clear local consent and launch the app.
- Confirm the consent screen appears before normal app flow.
- Test “Accept personalized ads”.
- Test “Continue without personalized ads”.
- Test “Manage choices”.
- Restart after a saved choice and confirm consent is not shown again.
- Confirm Settings includes Ad preferences and allows changing or resetting the local choice.
- Confirm wording never says “No ads” unless ads are truly disabled.
- Confirm no AdMob or Google UMP SDK is added yet.

## 7. Sign In With Apple Before Production

- Install and configure `expo-apple-authentication`.
- Enable Sign in with Apple in the Apple Developer account.
- Configure Apple identifiers, services, and redirect settings as needed.
- Configure EAS/iOS entitlements if required.
- Enable and configure the Supabase Apple provider.
- Connect Apple identity token to Supabase Auth.
- Test on a real iPhone, not only simulator.
- Keep email/password as fallback.

## 8. App Store / iOS Requirements

- Confirm bundle identifier, app name, icon, splash, and version are final.
- Confirm privacy nutrition labels match actual data collection.
- Confirm France/EU privacy wording is accurate.
- Confirm Sign in with Apple is available if any third-party/social login is offered.
- Confirm subscription products match planned prices before enabling real payments.
- Confirm no private keys or unverified credentials are bundled.
- Test on small and large iPhones through TestFlight.

## 9. Privacy / Sensitive Data

- Confirm sharing text excludes age, sex, weight, height, and BMI.
- Confirm feedback does not auto-attach profile, BMI, or detailed health data.
- Confirm BMI is not shown on Home.
- Confirm camera flows are hidden and `ENABLE_CAMERA_BONUS = false`.
- Confirm no photos, videos, or camera permissions are requested in MVP.
- Confirm Supabase Row Level Security is enabled for user-owned tables.

## 10. Senior-Friendly UX

- Confirm large readable text on all primary screens.
- Confirm buttons are large and not close to iPhone screen edges.
- Confirm no horizontal scrolling.
- Confirm white background with blue/yellow theme remains consistent.
- Confirm iPhone safe areas are respected.
- Confirm charts, prices, cards, and tabs do not overlap.
- Confirm medical/safety copy is calm and cautious.

## 11. Supabase Database Checks

- Confirm tables exist: `users_profile`, `workout_sessions`, `user_category_scores`, `score_history`, `feedback_submissions`.
- Confirm `users_profile.height_cm` exists and accepts 100-230 cm or null.
- Confirm `workout_sessions.duration_seconds`, `points`, `source`, `completed_at`, and local/app workout reference are supported.
- Confirm RLS policies allow users to read/write only their own rows.
- Confirm feedback insert policy matches signed-in and signed-out requirements.
- Confirm no mobile client policy allows writing subscription status.

## 12. Error Handling

- Test app launch with no network.
- Test sign in with wrong password.
- Test profile save while offline.
- Test workout completion while offline.
- Test feedback submission while offline.
- Confirm user-facing messages are gentle and non-technical.
- Confirm errors do not crash the app or block local fallback.

## 13. Offline / Local Fallback

- Confirm auth mock/local fallback works when Supabase env vars are absent.
- Confirm profile remains usable locally if remote load fails.
- Confirm workout completion and score update locally if sync fails.
- Confirm feedback shows a local success/fallback path if Supabase fails.
- Confirm local ad consent persists with AsyncStorage.

## 14. Final Manual Test Flow

- Fresh install: language -> onboarding -> safety -> ad consent -> auth -> profile setup -> Home.
- Complete profile review and verify BMI card is only there and in Profile.
- Start recommended workout -> timer -> rest -> completion.
- Confirm local score update and Supabase workout sync.
- Open Progress and verify basic/Pro sections behave correctly.
- Submit feedback from Settings.
- Change ad preferences from Settings.
- Sign out, restart, and sign in again.
- Restart signed in and confirm session/profile restore.
- Run `npm run typecheck`.
- Start Expo with `npx expo start --clear --tunnel` and test on a real iPhone.
