# DailyFit7 France - Release Remaining Priorities

This document organizes unfinished work before App Store submission.

Current status:

- Core MVP features mostly implemented
- French App Store listing prepared
- 3 screenshots prepared
- Privacy / Data wording prepared
- Apple Ads keywords prepared
- Product Page Optimization variants prepared
- App Store Connect checklist prepared
- RevenueCat direction decided
- EAS / Apple Developer setup still pending

Important rules:

- Do not position the app as medical.
- Home must not show BMI / IMC.
- Only list real Pro features.
- RevenueCat SDK is not implemented yet.
- App Store purchase code is not implemented yet.
- No ad SDK is implemented.
- Camera is disabled. `ENABLE_CAMERA_BONUS = false`.

## A. Required Before App Store Submission

These are release blockers.

- [ ] EAS iOS build
  - Create and install an iOS development build first.
  - Confirm production build profile later.

- [ ] Apple Developer / Bundle ID / capabilities
  - Confirm bundle identifier.
  - Confirm Sign in with Apple capability.
  - Confirm app icons, display name, and iOS config.

- [ ] Sign in with Apple real-device test
  - Test on real iPhone.
  - Confirm Supabase session is created.
  - Confirm session persists after app restart.
  - Confirm email/password fallback still works.

- [ ] RevenueCat / App Store subscriptions
  - Add RevenueCat SDK.
  - Connect App Store products:
    - `dailyfit7_pro_monthly`
    - `dailyfit7_pro_yearly`
  - Entitlement: `pro`
  - Offering: `default`
  - Replace dev Pro state with RevenueCat entitlement.

- [ ] Sandbox purchase and restore tests
  - Test monthly purchase.
  - Test yearly purchase.
  - Test restore purchases.
  - Test expired/cancelled subscription behavior if possible.

- [ ] Privacy Policy URL
  - Publish reviewed privacy policy.
  - Must include Supabase, Sign in with Apple, profile/workout/feedback sync, and future subscriptions.

- [ ] Support URL
  - Publish simple support page or contact page.
  - Avoid medical support wording.

- [ ] App Privacy / Nutrition Label
  - Complete App Store privacy data entry.
  - Use `docs/PRIVACY_DATA_FR.md`.
  - Confirm no private profile fields in sharing or feedback payload.

- [ ] Final legal placeholder cleanup
  - Replace placeholder Privacy Policy screen if production app links to it.
  - Replace placeholder Terms text if production app links to it.
  - Confirm legal review.

- [ ] BGM license confirmation
  - Confirm each BGM file license.
  - Confirm Sharou / しゃろう terms.
  - Confirm whether credit is required.
  - Confirm Credits / Licenses screen is accurate.

- [ ] Final QA on real iPhone
  - First launch
  - Auth
  - Profile
  - Workout completion
  - Workout sync
  - Feedback sync
  - Free daily limit
  - Pro purchase flow
  - BGM
  - Medals
  - Privacy / Terms / Credits

- [ ] Remove temporary screenshot/debug flags
  - `TEMP_AWARD_POINTS_ON_WORKOUT_EXIT_FOR_SCREENSHOTS = false`
  - `TEMP_USE_SCREENSHOT_POINTS_178 = false`
  - Confirm no debug colors remain.

## B. Preferably Before Submission

These are not strict blockers, but improve quality and review confidence.

- [ ] Expand screenshots from 3 to 5
  - Home
  - 7-Day Plan
  - Exercise Categories
  - Workout
  - Medals / Progress

- [ ] English listing polish
  - Keep English fallback ready.
  - Ensure Pro features match real features.

- [ ] Product Page Optimization setup
  - Prepare 3 PPO variants from `docs/PRODUCT_PAGE_OPTIMIZATION_FR.md`.
  - Upload only after base page is stable.

- [ ] Apple Search Ads initial setup
  - Use `docs/APPLE_ADS_KEYWORDS_FR.md`.
  - Start with small budget and high-priority keywords.

- [ ] Medal SVG display final check
  - Welcome + 10 medal SVGs visible.
  - Locked/unlocked states readable.
  - Medal modal not duplicated.

- [ ] Weekly Body Check wording check
  - Ensure gentle, non-medical wording.
  - BMI appears only in Profile / Review / Body Check.
  - No BMI on Home.

- [ ] French copy pass in app screens
  - Check mojibake / encoding issues.
  - Check button labels fit on iPhone.
  - Keep senior-friendly text.

- [ ] Screenshot capture with production-safe data
  - No BMI on Home.
  - No debug flags.
  - No private data.

## C. Can Be Done After Submission

These can wait for later releases.

- [ ] German localization
- [ ] More BGM tracks
- [ ] Apple Search Ads optimization after first data
- [ ] Additional PPO tests
- [ ] More exercise illustrations
- [ ] More workout variety
- [ ] Better long-term analytics
- [ ] More detailed Weekly Advice
- [ ] Web support / marketing site improvements
- [ ] Ad SDK integration, if still desired later

## D. Do Not Do / Deferred

These should not be included in the MVP release.

- [ ] Medical features
- [ ] Medical advice
- [ ] Diagnosis or treatment claims
- [ ] BMI as Home feature
- [ ] BMI improvement guarantee
- [ ] Weight-loss guarantee
- [ ] Long-term app support as Pro benefit
- [ ] Camera Bonus in MVP
- [ ] Camera posture estimation in MVP
- [ ] Fall prevention claims
- [ ] Rehabilitation / kiné positioning
- [ ] Any feature that requires storing or uploading camera frames

## Top 5 Priorities Now

1. Finish EAS iOS build and real iPhone installation.
2. Implement RevenueCat + App Store subscriptions and test Sandbox purchases.
3. Verify Sign in with Apple on a real iPhone.
4. Publish Privacy Policy URL and Support URL.
5. Run final real-device QA and remove screenshot/debug flags.

## Immediate Next Step

Next practical step:

```text
Finish Apple Developer / EAS setup, then create an iOS development build for real-device testing.
```

After the app runs in a development build on iPhone, the next major implementation step is RevenueCat subscription integration.
