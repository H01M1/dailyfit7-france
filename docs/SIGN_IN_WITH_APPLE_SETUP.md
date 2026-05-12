# Sign in with Apple Setup

Sign in with Apple is implemented in the Expo app for iOS and connected to Supabase Auth with `supabase.auth.signInWithIdToken`.

## Supabase

- Open Supabase Dashboard > Authentication > Providers.
- Enable Apple.
- Add the Apple Services ID / Client ID required by Supabase.
- Add the Apple private key, Key ID, and Team ID.
- Confirm the Supabase callback URL shown in the Apple provider settings is configured in Apple Developer.
- Keep using the public anon key in the app. Never add a service role key to the mobile app.

## Apple Developer

- Enable Sign in with Apple for the app identifier.
- Create/configure the required Services ID if Supabase requests one.
- Configure the return/callback URL from Supabase.
- Create a Sign in with Apple key if required by Supabase.
- Save Team ID, Key ID, Services ID, and private key securely.

## Expo / EAS / iOS

- `expo-apple-authentication` is installed.
- `app.json` includes the `expo-apple-authentication` config plugin.
- Build and test on a real iPhone. Apple sign-in is not a complete test on Android.
- For production builds, verify iOS entitlements are present after EAS build/prebuild.

## Real iPhone Test

- Install a development or TestFlight build on an iPhone.
- Open the auth screen and confirm the Apple button appears only on iOS.
- Tap Continue with Apple.
- Complete Apple authorization.
- Confirm Supabase creates or signs in the user.
- Confirm the app proceeds to profile setup or restores the existing session.
- Close and reopen the app to confirm session persistence.

## Notes

- Apple may return email and full name only on the first successful authorization.
- Email confirmation is not required for Apple sign-in.
- Profile sync remains separate and starts after the authenticated Supabase user exists.
