# RevenueCat Product Design

DailyFit7 France will use RevenueCat for Pro subscriptions. This document
defines the product IDs, RevenueCat mapping, and in-app wording before the SDK
is implemented.

No RevenueCat SDK or App Store purchase code is added yet.

## Pro Features

Pro currently unlocks:

- Unlimited gentle workouts
- Your 7-Day Plan
- 5 calm background tracks
- Weekly, monthly, and yearly Progress Charts
- Weekly Advice

Do not advertise features that are not implemented.

## App Store Connect Products

Create these auto-renewable subscriptions in one subscription group.

| Product Name | Product ID | Duration | Price |
| --- | --- | --- | --- |
| DailyFit7 Pro Monthly | `dailyfit7_pro_monthly` | 1 month | TODO: choose App Store price tier |
| DailyFit7 Pro Yearly | `dailyfit7_pro_yearly` | 1 year | TODO: choose App Store price tier |

Product notes:

- No lifetime purchase.
- No free trial unless the business decision changes later.
- Localize product names and descriptions for France before release.
- Confirm subscription group name in App Store Connect.

## RevenueCat Configuration

Create:

| RevenueCat Item | Value |
| --- | --- |
| Entitlement | `pro` |
| Offering | `default` |
| Package | `monthly` |
| Monthly product | `dailyfit7_pro_monthly` |
| Package | `annual` |
| Annual product | `dailyfit7_pro_yearly` |

Expected mapping:

- `default` offering
  - `monthly` package -> `dailyfit7_pro_monthly`
  - `annual` package -> `dailyfit7_pro_yearly`
- `pro` entitlement is active when the user has an active monthly or annual
  subscription.

## Paywall Copy

Use short, senior-friendly text.

Headline:

```text
DailyFit7 Pro
```

Subheadline:

```text
More gentle sessions, a simple weekly plan, calm music, and progress charts.
```

Pro benefits:

```text
Unlimited gentle workouts
Your 7-Day Plan
5 calm background tracks
Weekly, monthly, and yearly Progress Charts
Weekly Advice
```

Primary buttons:

```text
Continue with Monthly Pro
Continue with Yearly Pro
```

Price display:

```text
TODO: Monthly price
TODO: Yearly price
```

Subscription note:

```text
Subscription renews automatically through your Apple ID unless cancelled.
```

## Free / Pro Comparison Copy

Free:

```text
Free
1 gentle workout per day
Basic progress
Basic background music
```

Pro:

```text
Pro
Unlimited gentle workouts
Your 7-Day Plan
5 calm background tracks
Weekly, monthly, and yearly Progress Charts
Weekly Advice
```

Free limit message:

```text
You’ve completed today’s free session. Come back tomorrow or upgrade to Pro for unlimited gentle workouts.
```

## Restore Purchases Copy

Button:

```text
Restore Purchases
```

Helper text:

```text
Use this if you already subscribed with your Apple ID.
```

Success:

```text
Your Pro access has been restored.
```

No active subscription:

```text
No active Pro subscription was found for this Apple ID.
```

Error:

```text
Unable to restore purchases right now. Please try again.
```

## Implementation Notes For Later

Future RevenueCat implementation should:

- Keep the existing Paywall UI structure where possible.
- Replace dev purchase actions with RevenueCat purchase calls.
- Fetch RevenueCat `CustomerInfo` on app startup.
- Treat entitlement `pro` as the source of real Pro access.
- Keep dev Pro flag available for local development only.
- Route all access checks through `useProAccess()`.
- Keep Supabase profile, workout, feedback, and auth sync unchanged.

## Not Implemented Yet

This document does not add:

- RevenueCat SDK
- App Store payment code
- Real package loading
- Real purchase handling
- Real restore handling
- Production prices
- RevenueCat API keys
