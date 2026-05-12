# DailyFit7 France Privacy & Data Checklist

This is release groundwork, not final legal text. Final Privacy Policy, Terms of Use, App Store privacy labels, and GDPR wording need legal review before production release.

## Data Currently Handled

- Email / Supabase auth user id
- Age
- Sex
- Weight in kilograms
- Height in centimeters
- BMI calculated locally
- Main goal
- Comfort level
- Mobility level
- Preferred daily time
- Workout sessions
- 7 DailyFit7 category scores
- Feedback messages
- Optional feedback email
- Ad/privacy consent choice

## Sensitive Items

- Age
- Sex
- Weight
- Height
- BMI
- Workout and fitness information

## Current Privacy Checks

- BMI should appear only on Review Profile and Profile screens.
- BMI must not appear on Home.
- Progress sharing must not include age, sex, weight, height, or BMI.
- Feedback payload must not include age, sex, weight, height, or BMI.
- Feedback UI should remind users not to write sensitive medical details.
- Camera is disabled for MVP. Keep `ENABLE_CAMERA_BONUS = false`.
- Ad/privacy consent is local only for now. No ad SDK is connected.

## Before Release

- Replace placeholder Privacy Policy screen with reviewed legal text.
- Replace placeholder Terms of Use screen with reviewed legal text.
- Verify GDPR/EEA consent wording with counsel.
- Verify Supabase data retention and deletion flow.
- Verify App Store privacy nutrition labels.
- Configure Sign in with Apple before production.
- Confirm no service role key is included in the app.
- Confirm no sensitive profile fields are included in social sharing or feedback submissions.
