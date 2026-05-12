# DailyFit7 France

DailyFit7 France is an Expo React Native TypeScript app for elderly-friendly 3-minute home fitness in France. The current build uses mock providers for auth, subscriptions, ads, consent, and Supabase preparation.

## Run The App

Install dependencies:

```bash
npm install
```

Start Expo:

```bash
npm start
```

Run TypeScript checks:

```bash
npm run typecheck
```

## Environment Variables

Copy the example file:

```bash
cp .env.example .env.local
```

Expo public variables are bundled into the client app. Do not put server secrets or Supabase service-role keys in these variables.

Supported variables:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=
EXPO_PUBLIC_REVENUECAT_PROJECT_ID=
EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID=
EXPO_PUBLIC_ADMOB_IOS_APP_ID=
EXPO_PUBLIC_ADS_ENABLED=
```

`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are read by [environment.ts](/C:/Users/tosak/DailyFit7/src/infrastructure/config/environment.ts). Put them in `.env.local` for local development. When both values are present, [supabaseClient.ts](/C:/Users/tosak/DailyFit7/src/infrastructure/supabase/supabaseClient.ts) creates a real Supabase JS client with the public anon key. If either value is missing, it keeps the local fallback state.

## Current Local Fallback Mode

The app keeps local fallback behavior when real service environment variables are missing.

- Auth uses Supabase email auth when `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are present.
- Auth falls back to local mock behavior when Supabase env vars are missing.
- Subscriptions are mock-only.
- Ad consent is mock-only.
- AdMob banner is a placeholder.
- Profile, score, workout, and feedback syncing are still local only.
- Workout seed data is local TypeScript data.

This keeps development safe while product flows are being built.

## Supabase Setup Later

1. Create a Supabase project.
2. Configure email authentication in Supabase Auth.
3. Add the project URL and anon key to `.env.local`:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

4. Run [supabase/schema.sql](/C:/Users/tosak/DailyFit7/supabase/schema.sql) in the Supabase SQL editor after reviewing it.
5. Confirm Row Level Security is enabled for user-owned tables.
6. Confirm `@supabase/supabase-js`, `@react-native-async-storage/async-storage`, and `react-native-url-polyfill` are installed.
7. Test email sign up and sign in with Supabase Auth.
8. Import production workout catalog data into `workouts` and `workout_exercises`.

Expo / Metro troubleshooting:

- If Metro reports a Supabase Realtime module resolution error, stop Expo and restart with a clean cache:

```bash
npx expo start --clear --tunnel
```

- This project includes [metro.config.js](/C:/Users/tosak/DailyFit7/metro.config.js) to prefer module builds and avoid brittle package-export resolution for Supabase packages in Expo React Native.
- Supabase React Native support also requires `react-native-url-polyfill/auto`, imported before the Supabase client is created.

Security notes:

- Do not commit real Supabase keys in `.env.local` or any source file.
- Never ship the Supabase service-role key in the Expo app.
- User-owned tables use RLS policies based on `auth.uid()`.
- Workouts are publicly readable.
- Subscription writes should be handled server-side, not by the app client.

## RevenueCat Setup Later

RevenueCat is prepared with mock-only code and is not connected to the real SDK yet. Do not commit real RevenueCat keys.

App Store subscription product IDs:

- `dailyfit7_fr_weekly`
- `dailyfit7_fr_monthly`
- `dailyfit7_fr_yearly`

RevenueCat entitlement:

- `pro`

RevenueCat packages:

- `weekly`
- `monthly`
- `yearly`

Future steps:

- Create iOS auto-renewable subscription products for weekly, monthly, and yearly Pro plans.
- Configure the `pro` entitlement in RevenueCat.
- Attach the `weekly`, `monthly`, and `yearly` packages to the matching App Store product IDs.
- Add the public iOS RevenueCat SDK key and project ID to `.env.local`.
- Install and initialize the RevenueCat SDK in the service placeholder.
- Replace mock purchase state in `MockSubscriptionProvider`.
- Add secure webhook handling to update the Supabase `subscriptions` table.

iOS subscription setup checklist:

- Confirm product IDs exactly match the IDs listed above.
- Set local prices to weekly `€6.99`, monthly `€14.99`, and yearly `€69.99`.
- Leave free trials disabled.
- Do not create a lifetime product.
- Complete App Store Connect subscription group, tax, banking, and review metadata.
- Test purchases with StoreKit or sandbox before enabling production keys.

No free trial and no lifetime purchase are currently planned.

## AdMob And Google UMP Setup Later

Real ads are not implemented yet. The current app uses a small mock Home banner and mock consent choices only.

Future steps:

- Create an AdMob app for DailyFit7 France.
- Create an iOS banner ad unit.
- Configure the iOS AdMob app ID.
- Add ad environment variables to `.env.local`:

```bash
EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID=
EXPO_PUBLIC_ADMOB_IOS_APP_ID=
EXPO_PUBLIC_ADS_ENABLED=
```

- Set up the Google UMP SDK later for France/EU GDPR consent requirements.
- Respect GDPR/EEA consent requirements before requesting personalized ads.
- Store consent choices in `user_consents`.
- Add AdMob app and iOS banner unit IDs.
- Replace `MockAdMobBanner` with a real banner component.
- Keep ads off during onboarding, consent, auth, paywall, workout detail, workout timer, and completion flows.
- Keep interstitial and rewarded ads disabled unless a future phase explicitly adds them.
- Do not commit real ad IDs unless they are intentionally public client configuration for the release build.

## Workout BGM Setup Later

Background music support uses `expo-audio`. BGM is optional and defaults off.

Put audio files in:

```bash
assets/audio/
```

Allowed audio:

- Original app-owned loops.
- Public domain audio.
- Royalty-free licensed audio that permits mobile app distribution.
- Properly licensed audio with written permission.

Do not add copyrighted Radio Taiso music without permission. Do not add shuttle run / beep test audio without permission.

Sharou / しゃろう music may be used only after checking the official distribution terms and confirming the license allows use in a commercial mobile app.

Current safe filenames:

- `gentle_bgm_1.mp3` - To be confirmed; creator: Sharou / しゃろう.
- `gentle_bgm_2.mp3` - To be confirmed; creator: Sharou / しゃろう.
- `gentle_bgm_3.mp3` - You and Me; creator: Sharou / しゃろう.
- `gentle_bgm_4.mp3` - さみしいおばけと東京の月; creator: Sharou / しゃろう.
- `gentle_bgm_5.mp3` - サンタは中央線でやってくる; creator: Sharou / しゃろう.

Free users use the basic BGM track. Pro users use random playback from all 5 enabled gentle background tracks. Source URLs and final license confirmation must be filled in before production release.

Planned future filenames:

- `gentle_morning_loop.mp3`
- `soft_classical_loop.mp3`
- `light_march_loop.mp3`
- `rest_soft_bell.mp3`

iPhone audio test notes:

- BGM may not be heard if device volume is low, audio output is routed to Bluetooth, or the device audio mode is muted.
- Test on device with volume up and confirm the expected audio output route.
- The Settings screen includes a short BGM test button for confirming the local file and playback service.
- If BGM starts late even after the app logs playback start, check whether the MP3 has silence at the beginning. Trim the audio file or use another verified file with a shorter intro.

Recommended safe alternatives:

- Commission a short original loop.
- Use public domain classical recordings with verified source/license.
- Use royalty-free ambient or light percussion loops with a clear commercial app license.

How to add a safe BGM file:

1. Put the checked audio file in [assets/audio](/C:/Users/tosak/DailyFit7/assets/audio).
2. Record the title, creator, source URL, license URL or license text, and date accessed in [assets/audio/README.md](/C:/Users/tosak/DailyFit7/assets/audio/README.md).
3. Update [bgmTracks.ts](/C:/Users/tosak/DailyFit7/src/features/workouts/audio/bgmTracks.ts):
   - Set `title`.
   - Set `creator`.
   - Set `sourceName`.
   - Set `sourceUrl`.
   - Set `licenseNote`.
   - Set `creditRequired`.
   - Set `localFileName`.
   - Set `enabled: true` only after the license is confirmed.
4. Update [bgmService.ts](/C:/Users/tosak/DailyFit7/src/features/workouts/services/bgmService.ts) to map the file name to a local asset.
5. Run `npm run typecheck` and test workout timer start/exit/completion.

Licensing checklist:

- Commercial mobile app use is allowed.
- Redistribution inside an app bundle is allowed.
- Credit requirements are understood and displayed if needed.
- The source and license URLs are saved.
- The date accessed is recorded.
- Radio Taiso and shuttle run / beep test audio are not used unless explicit permission is obtained.
- Do not commit unverified copyrighted audio.

## Camera Bonus Preparation

Camera bonus is a Phase 1 local preparation feature. It is optional, prepared as a Pro feature, and controlled by `ENABLE_CAMERA_BONUS` in [developerFeatures.ts](/C:/Users/tosak/DailyFit7/src/config/developerFeatures.ts).

MVP status: `ENABLE_CAMERA_BONUS` is currently `false`. Camera Bonus is hidden from user-facing screens and will be revisited later with proper on-device pose detection and privacy review.

Privacy rules:

- Do not save photos or videos.
- Do not upload camera frames.
- Do not store camera image data.
- Store only camera consent status and numeric bonus points in local mock state.
- Keep camera use optional; DailyFit7 must work without camera.
- Do not make medical claims or diagnose posture issues.

Current mock behavior:

- The main camera bonus flow is now in-session on `WorkoutTimerScreen`.
- Camera mode shows the correct exercise illustration and the live camera preview together.
- The mock camera bonus awards `+1` after camera mode stays enabled during an exercise for 10 seconds.
- Maximum camera bonus per workout: `+3`.
- Maximum camera bonus per day: `+6`.
- Camera bonus points are displayed separately on completion, then added to the session total.
- The separate `CameraCheckScreen` is retained only as a future/debug screen and is not the main active workout flow.
- Free users are routed to Pro before camera consent or camera permission is requested.

Future AI posture detection TODO:

- Evaluate MediaPipe pose detection for on-device processing only.
- Add exercise-specific pose rules.
- Replace the 10-second mock hold with on-device landmark comparison.
- Keep no image storage and no frame uploads.
- Complete a privacy review before production release.
- Recheck camera permission copy before App Store submission.

## Production TODOs

- Replace mock auth with Supabase Auth.
- Persist onboarding, profile, consent, subscription, and session state.
- Replace local workout seed data with Supabase data.
- Add RevenueCat SDK and webhook integration.
- Add Google UMP SDK and AdMob banner integration.
- Add analytics with GDPR-aware consent checks.
- Add accessibility QA on real iPhones.
- Add tests for subscription gating, daily workout limits, and ad visibility.
