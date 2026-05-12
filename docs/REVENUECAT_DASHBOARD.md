# RevenueCat Dashboard Setup

DailyFit7 France will use RevenueCat to manage App Store subscriptions. This
document describes the RevenueCat Dashboard setup needed before adding the SDK
to the app.

No RevenueCat SDK or App Store purchase code is added in this step.

## Subscription Products

App Store Connect product IDs:

- `dailyfit7_pro_monthly`
- `dailyfit7_pro_yearly`

DailyFit7 Pro unlocks:

- Unlimited gentle workouts
- Your 7-Day Plan
- 5 calm background tracks
- Weekly, monthly, and yearly Progress Charts
- Weekly Advice

## Create RevenueCat Project

1. Sign in to RevenueCat.
2. Create a new project for DailyFit7 France.
3. Use a clear project name, for example:

```text
DailyFit7 France
```

4. Keep production and development configuration easy to distinguish.

## Add iOS App

1. In the RevenueCat project, add an iOS app.
2. Select App Store as the store.
3. Enter the iOS bundle identifier used by the Expo / EAS build.
4. Confirm the bundle identifier matches App Store Connect exactly.
5. Save the iOS public SDK key for later environment configuration.

Do not paste the public SDK key directly into source code.

## App Store Connect Connection Notes

RevenueCat must be able to read App Store products.

Before package testing:

- App Store Connect app exists.
- Bundle identifier matches the RevenueCat iOS app.
- Subscription products exist in App Store Connect.
- Product IDs match exactly.
- App Store Connect agreements, tax, and banking are complete if required.
- Products are available for sandbox testing.

If product IDs do not match exactly, RevenueCat packages may not appear.

## Add Products In RevenueCat

Add these products:

| RevenueCat Product | App Store Product ID |
| --- | --- |
| DailyFit7 Pro Monthly | `dailyfit7_pro_monthly` |
| DailyFit7 Pro Yearly | `dailyfit7_pro_yearly` |

Confirm both products are connected to the iOS app.

## Create Entitlement

Create one entitlement:

```text
pro
```

Attach both products to the `pro` entitlement:

- `dailyfit7_pro_monthly`
- `dailyfit7_pro_yearly`

The app will treat a user as Pro when RevenueCat `CustomerInfo` reports the
`pro` entitlement as active.

## Create Offering

Create one offering:

```text
default
```

This will be the app's normal paywall offering.

## Create Packages

In the `default` offering, create:

| Package | Product |
| --- | --- |
| `monthly` | `dailyfit7_pro_monthly` |
| `annual` | `dailyfit7_pro_yearly` |

Use RevenueCat's standard package identifiers where possible:

- Monthly package: `monthly`
- Annual package: `annual`

## API Key Handling

Use only the iOS public SDK key in the mobile app.

Planned Expo environment variable:

```text
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=
```

Rules:

- Do not hardcode the public SDK key in source files.
- Do not commit real keys if the repository should stay key-free.
- Never put RevenueCat secret API keys in the app.
- Never put App Store private keys or service-role keys in the app.
- Keep production keys and development notes clearly separated.

## Sandbox Test Readiness

Before testing purchases:

- `pro` entitlement exists.
- `default` offering exists.
- `monthly` package maps to `dailyfit7_pro_monthly`.
- `annual` package maps to `dailyfit7_pro_yearly`.
- RevenueCat products show as available.
- App Store sandbox tester account is ready.
- Testing is done on a real iPhone with EAS development build or TestFlight.
- Paywall can load monthly and annual packages.
- Restore Purchases path is ready to test.

## Expected App Logic Later

Future app implementation:

1. Initialize RevenueCat with `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`.
2. Fetch `CustomerInfo` on app startup.
3. If `customerInfo.entitlements.active.pro` exists, Pro is active.
4. Otherwise the user is Free.
5. Keep the development Pro flag for local testing only.
6. Route access through the existing `useProAccess()` layer.

## Not Implemented Yet

This document does not add:

- RevenueCat SDK
- App Store purchase code
- Real package loading
- Real restore purchases
- Real entitlement checks
- Real API keys

Those changes should be made only after App Store Connect and RevenueCat
Dashboard setup are ready.
