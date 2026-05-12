# EAS Development Build

DailyFit7 France needs an EAS development build for real iPhone testing,
including future RevenueCat / App Store subscription testing.

This step does not add RevenueCat SDK or App Store purchase code.

## Current App Setup

- Expo React Native + TypeScript
- iOS bundle identifier: `com.dailyfit7.france`
- Sign in with Apple package: `expo-apple-authentication`
- Sign in with Apple config:
  - `expo-apple-authentication` plugin is listed in `app.json`
  - `ios.usesAppleSignIn` is set to `true`
- Camera remains disabled for the MVP:
  - `ENABLE_CAMERA_BONUS = false`
- RevenueCat is not installed yet.

## eas.json Profiles

The project includes:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "resourceClass": "m-medium"
      }
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  }
}
```

Use `development` for local testing with a custom development client.

## Build Commands

Install or update EAS CLI if needed:

```powershell
npm install -g eas-cli
```

Log in:

```powershell
eas login
```

Configure the project if EAS has not been initialized:

```powershell
eas build:configure
```

Create an iOS development build:

```powershell
eas build --profile development --platform ios
```

Start Metro for the development build:

```powershell
npx expo start --dev-client --clear --tunnel
```

## iPhone Requirements

For internal iPhone testing:

- Use an Apple Developer account.
- Register the test device if using internal/ad hoc distribution.
- Confirm provisioning profiles include Sign in with Apple entitlement.
- Install the generated development build on the real iPhone.
- Use the development build, not Expo Go.

## Sign in with Apple Checks

Before testing:

- Bundle identifier in Apple Developer must match `com.dailyfit7.france`.
- Sign in with Apple capability must be enabled for the app identifier.
- Supabase Apple provider must be configured for production Apple login.
- Test on a real iPhone. Apple credential state checks are not reliable on the
  simulator.

## RevenueCat Preparation

Before adding RevenueCat SDK:

- App Store Connect products exist:
  - `dailyfit7_pro_monthly`
  - `dailyfit7_pro_yearly`
- RevenueCat Dashboard is configured:
  - Entitlement: `pro`
  - Offering: `default`
  - Package `monthly` -> `dailyfit7_pro_monthly`
  - Package `annual` -> `dailyfit7_pro_yearly`
- Public iOS SDK key is ready for:

```text
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=
```

Do not put RevenueCat secret API keys in the app.

## Environment Variables

The development build should receive the same public Expo environment variables
used by the local app:

```text
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=
```

RevenueCat key remains empty until the SDK implementation phase.

## Manual Smoke Test After Build

On a real iPhone:

1. Launch the development build.
2. Complete ad/privacy consent.
3. Sign in with Apple.
4. Confirm session persistence after app restart.
5. Confirm Home does not show BMI.
6. Confirm Profile shows BMI.
7. Complete one workout.
8. Confirm workout sync in Supabase.
9. Submit feedback.
10. Confirm feedback sync in Supabase.
11. Confirm Free user daily limit.
12. Toggle BGM and voice guidance.
13. Open Collection and confirm medals display.

## Not Implemented Yet

This setup does not add:

- RevenueCat SDK
- App Store purchase code
- Real subscription package loading
- Real restore purchases
- Ad SDK
- Camera feature activation
