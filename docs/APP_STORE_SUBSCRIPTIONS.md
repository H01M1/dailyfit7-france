# App Store Connect Subscription Setup

DailyFit7 France will use App Store subscriptions through RevenueCat. This
document lists the App Store Connect setup required before connecting
RevenueCat in code.

No app code, RevenueCat SDK, or App Store purchase code is added in this step.

## Pro Features

DailyFit7 Pro includes:

- Unlimited gentle workouts
- Your 7-Day Plan
- 5 calm background tracks
- Weekly, monthly, and yearly Progress Charts
- Weekly Advice

Do not mention features that are not implemented.

## Subscription Group

Create one subscription group in App Store Connect.

Suggested group name:

```text
DailyFit7 Pro
```

Notes:

- Monthly and yearly subscriptions must be in the same group.
- Users should only be able to hold one DailyFit7 Pro subscription at a time.
- Confirm group display name and localization before release.

## Products To Create

| Display Name | Product ID | Duration | Price |
| --- | --- | --- | --- |
| DailyFit7 Pro Monthly | `dailyfit7_pro_monthly` | 1 month | TODO: choose price |
| DailyFit7 Pro Yearly | `dailyfit7_pro_yearly` | 1 year | TODO: choose price |

## Create Monthly Product

1. Open App Store Connect.
2. Select the DailyFit7 France app.
3. Go to In-App Purchases / Subscriptions.
4. Create or open the `DailyFit7 Pro` subscription group.
5. Add a new auto-renewable subscription.
6. Set the display name:

```text
DailyFit7 Pro Monthly
```

7. Set the Product ID:

```text
dailyfit7_pro_monthly
```

8. Set duration:

```text
1 month
```

9. Set price:

```text
TODO
```

10. Add English and French localization.

## Create Yearly Product

1. In the same `DailyFit7 Pro` subscription group, add another auto-renewable
   subscription.
2. Set the display name:

```text
DailyFit7 Pro Yearly
```

3. Set the Product ID:

```text
dailyfit7_pro_yearly
```

4. Set duration:

```text
1 year
```

5. Set price:

```text
TODO
```

6. Add English and French localization.

## Description Copy

English:

```text
DailyFit7 Pro gives you unlimited gentle workouts, your 7-Day Plan, 5 calm background tracks, progress charts, and weekly advice.
```

French:

```text
DailyFit7 Pro vous donne accès à des exercices doux illimités, à votre programme de 7 jours et à 5 musiques calmes.
```

## Localization Plan

Initial localizations:

- English
- French

Before release, confirm:

- Display names fit App Store UI.
- Description does not promise unimplemented features.
- French copy is simple, respectful, and senior-friendly.
- Pricing text and subscription duration are clear.

## RevenueCat Mapping

After App Store Connect products exist, configure RevenueCat:

- Entitlement: `pro`
- Offering: `default`
- Package `monthly` -> `dailyfit7_pro_monthly`
- Package `annual` -> `dailyfit7_pro_yearly`

Important:

- Product IDs must match exactly.
- RevenueCat package names should match the app plan:
  - `monthly`
  - `annual`
- Do not connect app code until packages are visible in RevenueCat.

## Before Sandbox Testing

Confirm:

- Bundle identifier matches the App Store Connect app.
- Paid Apps agreement, tax, and banking are complete if required.
- Monthly and yearly products are in the same subscription group.
- Product IDs are exactly:
  - `dailyfit7_pro_monthly`
  - `dailyfit7_pro_yearly`
- Products are available for testing.
- English and French localization exists.
- Prices are selected.
- No accidental free trial is enabled unless intentionally chosen.
- No lifetime purchase product exists.
- RevenueCat product mapping is complete.
- A real iPhone test path is ready through EAS development build or TestFlight.
- Sandbox tester account is available.

## Not Done Yet

This document does not add:

- RevenueCat SDK
- App Store purchase code
- Real package loading
- Real restore purchases
- Final prices
- Production RevenueCat API keys
