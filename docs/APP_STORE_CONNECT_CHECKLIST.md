# DailyFit7 France - App Store Connect Checklist

This checklist is for App Store Connect submission preparation.

Current status:

- French App Store listing prepared
- 3 screenshots prepared
- Privacy / Data wording prepared
- Apple Ads keywords prepared
- Product Page Optimization variants prepared
- RevenueCat / subscription plan documented
- EAS Development Build preparation in progress

Important rules:

- Do not position DailyFit7 as a medical app.
- Do not center BMI / IMC in App Store copy or screenshots.
- Home must not show BMI / IMC.
- Do not claim treatment, diagnosis, disease improvement, pain relief, weight loss, or guaranteed BMI improvement.
- Only list real Pro features.
- Do not mention Long-term support.
- Camera is disabled for MVP. `ENABLE_CAMERA_BONUS = false`.
- No ad SDK is integrated yet.
- RevenueCat SDK and App Store purchase code are not integrated yet.

## 1. App Name

- [ ] Use: `DailyFit7 France`
- [ ] Confirm App Store name length is under 30 characters.
- [ ] Avoid medical, therapy, or treatment wording.

## 2. Subtitle

- [ ] Use recommended FR subtitle:

```text
Exercices doux en 3 min
```

- [ ] Confirm subtitle is under 30 characters.
- [ ] Avoid BMI / IMC, medical, and weight-loss wording.

## 3. Promotional Text

- [ ] Use FR promotional text from `docs/APP_STORE_LISTING_FR.md`.
- [ ] Keep it short and non-medical.
- [ ] Confirm no Long-term support claim.

## 4. Description

- [ ] Use FR description from `docs/APP_STORE_LISTING_FR.md`.
- [ ] Confirm Pro features match current app:
  - Unlimited gentle workouts
  - 7-Day Plan
  - 5 calm background tracks
  - Weekly / Monthly / Yearly progress charts
  - Weekly Advice
- [ ] Confirm no treatment / diagnosis / weight-loss / BMI improvement claim.

## 5. Keywords

- [ ] Use comma-separated FR keywords from `docs/APP_STORE_LISTING_FR.md`.
- [ ] Keep under 100 characters.
- [ ] Avoid:
  - médical
  - traitement
  - diagnostic
  - douleur
  - perte de poids
  - maigrir
  - médecin
  - kiné
  - IMC / BMI

## 6. Screenshots

- [ ] Start with 3 screenshots if needed.
- [ ] Target size: `1290 x 2796 px`.
- [ ] Format: PNG or JPG.
- [ ] No BMI / IMC on screenshots.
- [ ] No Camera Bonus.
- [ ] No debug UI.
- [ ] No medical-looking claims.
- [ ] Recommended initial screenshots:
  - Home
  - Workout or Exercise Categories
  - Medals / Collection or 7-Day Plan
- [ ] Later improve to 5 screenshots:
  - Home
  - 7-Day Plan
  - Exercise Categories
  - Guided Workout
  - Medals / Progress

## 7. App Category

- [ ] Primary category: Health & Fitness.
- [ ] Confirm copy does not make the app look medical.
- [ ] Optional secondary category: Lifestyle, if appropriate.

## 8. Age Rating

- [ ] Complete App Store age rating questionnaire.
- [ ] Confirm no medical advice, diagnosis, or treatment content.
- [ ] Confirm no user-generated public content.
- [ ] Confirm no camera feature exposed in MVP.

## 9. Privacy Policy URL

- [ ] Create a public Privacy Policy URL.
- [ ] Ensure it covers:
  - Supabase Auth
  - profile sync
  - workout sync
  - feedback sync
  - Sign in with Apple
  - ad/privacy consent preparation
  - no camera use in MVP
  - no ad SDK yet
  - future subscription provider if added
- [ ] Replace placeholder text before production submission.

## 10. App Privacy / Nutrition Label

- [ ] Use `docs/PRIVACY_DATA_FR.md` as input notes.
- [ ] Review data categories:
  - email / auth user id
  - age
  - sex
  - weight
  - height
  - BMI calculated locally
  - goal
  - comfort level
  - mobility level
  - preferred daily time
  - workout sessions
  - category points
  - total points
  - medals
  - login bonus history
  - weekly body check data
  - feedback messages
  - optional feedback email
  - ad/privacy consent choice
- [ ] Confirm sharing excludes age, sex, weight, height, BMI / IMC.
- [ ] Confirm feedback payload excludes age, sex, weight, height, BMI / IMC.

## 11. In-App Purchases

- [ ] RevenueCat SDK is not implemented yet.
- [ ] App Store purchase code is not implemented yet.
- [ ] Before submission with paid Pro:
  - [ ] Create App Store products:
    - `dailyfit7_pro_monthly`
    - `dailyfit7_pro_yearly`
  - [ ] Configure RevenueCat entitlement:
    - `pro`
  - [ ] Configure RevenueCat offering:
    - `default`
  - [ ] Configure packages:
    - monthly
    - annual
  - [ ] Run Sandbox purchase tests.
  - [ ] Run Restore Purchases tests.

## 12. Sign in with Apple

- [ ] Confirm Sign in with Apple button appears on iOS.
- [ ] Confirm email/password fallback still works.
- [ ] Configure Apple Developer settings.
- [ ] Configure Supabase Apple provider.
- [ ] Configure EAS/iOS entitlements if required.
- [ ] Test on a real iPhone.
- [ ] Confirm session persistence after app restart.

## 13. Encryption / Export Compliance

- [ ] Complete App Store export compliance questions.
- [ ] Confirm app uses standard HTTPS/network encryption only, unless additional crypto is added.
- [ ] Confirm no custom encryption is added.
- [ ] Re-check after RevenueCat integration.

## 14. Copyright / BGM Credits

- [ ] Confirm every BGM file has documented license status.
- [ ] Confirm Credits / Licenses screen lists BGM credits.
- [ ] Confirm no unverified copyrighted audio is included.
- [ ] Confirm no Radio Taiso or shuttle run audio is included.
- [ ] Confirm Sharou / しゃろう license and attribution requirements before release.

## 15. Support URL

- [ ] Create public Support URL.
- [ ] Include contact or feedback guidance.
- [ ] Avoid medical support wording.

## 16. Marketing URL

- [ ] Optional.
- [ ] If provided, ensure it matches App Store claims.
- [ ] No medical, treatment, weight-loss, or BMI improvement claims.

## 17. Review Notes

- [ ] Explain that the app is a gentle fitness / wellness app, not medical.
- [ ] Mention Sign in with Apple is available on iOS.
- [ ] If subscriptions are included, explain Pro unlocks:
  - unlimited gentle workouts
  - 7-Day Plan
  - 5 calm background tracks
  - progress charts
  - Weekly Advice
- [ ] Mention camera is disabled in MVP if needed.
- [ ] Provide test account or demo instructions.

## 18. Test Account / Demo Info

- [ ] Prepare test account if Apple Review needs one.
- [ ] Confirm reviewer can access:
  - Home
  - Exercise category flow
  - Workout
  - Profile
  - Feedback
  - Collection
  - Settings
  - Pro/paywall flow
- [ ] If using subscriptions, provide Sandbox info as needed.

## 19. RevenueCat / Subscription Status

- [ ] RevenueCat SDK not added yet.
- [ ] Real App Store subscriptions not connected yet.
- [ ] Current Pro state is development/local.
- [ ] Do not submit paid subscription claims until RevenueCat + App Store products are working.
- [ ] Keep dev Pro flag out of production behavior.

## 20. Final QA Before Submission

- [ ] Home does not show BMI / IMC.
- [ ] Profile can show BMI as general estimate.
- [ ] Sharing does not include age, sex, weight, height, BMI / IMC.
- [ ] Feedback payload does not include age, sex, weight, height, BMI / IMC.
- [ ] Camera is disabled. `ENABLE_CAMERA_BONUS = false`.
- [ ] Free user: 1 workout per day.
- [ ] Pro user: unlimited workouts after real entitlement is connected.
- [ ] Workout completion sync works.
- [ ] Feedback sync works.
- [ ] Sign in with Apple works on real iPhone.
- [ ] BGM works and credits are visible.
- [ ] Medals / Collection display correctly.
- [ ] No debug screenshot flags remain enabled.
- [ ] No debug colors remain.
- [ ] No placeholder legal text remains in production screens.

## App Review Risk Points

- Medical positioning: avoid all diagnosis/treatment claims.
- BMI: keep as general estimate only, not App Store selling point.
- Subscriptions: do not submit until products, RevenueCat, purchase, restore, and sandbox tests are complete.
- Sign in with Apple: required if third-party auth is offered.
- Privacy: ensure App Privacy labels match actual data handling.
- BGM: license and credit must be clear.
- Camera: ensure disabled feature is not visible or requesting permission.
