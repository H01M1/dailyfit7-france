# RevenueCat Setup Plan

DailyFit7 France will use RevenueCat for App Store subscriptions, but the SDK is
not connected yet. This document is the implementation checklist for the future
RevenueCat phase.

## Current Pro Features

- Unlimited gentle workouts
- Personalized 7-Day Plan
- Calm BGM library with 5 tracks
- Weekly, monthly, and yearly Progress Charts
- Weekly Advice

Free users keep:

- 1 workout per local day
- Basic Home, Exercise, Profile, Settings, Feedback, and Progress access
- Basic BGM access

## App Store Connect Products

Create auto-renewable subscriptions in one subscription group.

| Product | Product ID | Notes |
| --- | --- | --- |
| Monthly Pro | `dailyfit7_pro_monthly` | Monthly recurring subscription |
| Yearly Pro | `dailyfit7_pro_yearly` | Annual recurring subscription |

Before release:

- Confirm prices, localizations, screenshots, review notes, and subscription
  group display name in App Store Connect.
- Confirm no free trial is configured unless the business decision changes.
- Confirm there is no lifetime purchase.
- Test with App Store sandbox accounts before production submission.

## RevenueCat Dashboard

Create:

- Entitlement: `pro`
- Offering: `default`
- Packages:
  - `monthly` mapped to `dailyfit7_pro_monthly`
  - `annual` mapped to `dailyfit7_pro_yearly`

RevenueCat product mapping should match App Store Connect exactly. A typo in a
product ID will make packages unavailable in sandbox and production.

## Expo / EAS Notes

- Do not use Expo Go for final purchase testing. Use an EAS development build or
  TestFlight build.
- Add the RevenueCat SDK only in the implementation phase.
- Store public RevenueCat keys in environment variables, not in source code.
- Never add App Store shared secrets, private keys, or service-role keys to the
  mobile app.
- Verify iOS bundle identifier matches the App Store Connect app.
- Confirm Sign in with Apple and Supabase Auth continue to work in the same
  build.

Planned environment variables:

```text
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=
EXPO_PUBLIC_REVENUECAT_PROJECT_ID=
```

## Pro Access Flow

Future app startup flow:

1. Initialize RevenueCat when a real iOS API key is present.
2. Fetch RevenueCat `CustomerInfo`.
3. If entitlement `pro` is active, treat the user as Pro.
4. If entitlement `pro` is not active, treat the user as Free.
5. If the development Pro flag is enabled, treat the user as Pro for local
   development only.
6. Route all feature checks through the existing `useProAccess()` layer.

The current development Pro state should remain available for local testing. It
must be clearly separated from real App Store entitlement state before release.

## Files Expected To Change Later

Likely implementation files:

- `src/features/subscriptions/application/useProAccess.ts`
- `src/features/subscriptions/application/MockSubscriptionProvider.tsx`
- `src/features/subscriptions/infrastructure/revenueCatService.ts`
- `src/features/subscriptions/presentation/PaywallScreen.tsx`
- `src/features/subscriptions/presentation/ProHubScreen.tsx`
- `src/features/subscriptions/config/subscriptionConfig.ts`
- `.env.example`
- `README.md`

The goal is to keep the existing `useProAccess()` API stable so screens do not
need RevenueCat-specific logic.

## Restore Purchases

Future restore flow:

1. User taps Restore Purchases on the Paywall.
2. App calls RevenueCat restore purchases.
3. App refreshes `CustomerInfo`.
4. If entitlement `pro` is active, update Pro state.
5. Show a short success message.
6. If no active subscription is found, show a gentle message that no active Pro
   subscription was found.

Restore must not affect Supabase profile, workout, or feedback data.

## Sandbox Test Plan

Use a real iPhone with an EAS development build or TestFlight build.

1. Create App Store sandbox tester accounts.
2. Install a build with RevenueCat configured.
3. Confirm Paywall packages load:
   - monthly
   - annual
4. Purchase monthly in sandbox.
5. Confirm RevenueCat entitlement `pro` becomes active.
6. Confirm Pro unlocks:
   - unlimited workouts
   - 7-Day Plan
   - 5-track BGM library
   - Progress Charts
   - Weekly Advice
7. Sign out and sign back in.
8. Confirm session persistence and Pro state restore.
9. Delete/reinstall the app.
10. Test Restore Purchases.
11. Cancel subscription in sandbox settings.
12. Confirm app returns to Free after entitlement expires.

## Privacy And Data Notes

- RevenueCat should receive purchase identity data only.
- Do not send age, sex, weight, height, BMI, or detailed health profile data to
  RevenueCat.
- Continue to keep BMI off Home.
- Continue to keep camera disabled for MVP:
  `ENABLE_CAMERA_BONUS = false`.
- Do not add ad SDK as part of the RevenueCat phase.

## Not Implemented Yet

This document does not add:

- RevenueCat SDK
- App Store purchase code
- Real paywall package loading
- Real restore purchases
- Real entitlement syncing
- Any RevenueCat keys

Implementation should happen in a separate phase after App Store Connect and
RevenueCat Dashboard configuration is ready.
