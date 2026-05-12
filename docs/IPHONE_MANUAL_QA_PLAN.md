# DailyFit7 France iPhone Manual QA Plan

Use this plan on a real iPhone with Expo/TestFlight. Run with a clean install when possible.

## 1. First Launch

Steps:
- Install/open the app for the first time.
- Do not sign in yet.

Expected result:
- App opens without crash.
- Text is large and readable.
- No horizontal scroll.
- Safe areas are respected.

Supabase table:
- None.

## 2. Ad / Privacy Consent

Steps:
- Launch with no saved consent choice.
- Tap “Manage choices”.
- Go back to the main choice area.
- Tap “Continue without personalized ads”.
- Restart the app.

Expected result:
- Consent screen appears only when no choice is saved.
- Wording does not say “No ads”.
- After choosing, consent screen does not appear again.

Supabase table:
- None. Consent is local only.

## 3. Email Sign Up / Sign In During Development

Steps:
- Use email/password on the auth screen.
- Create a new account with Supabase email confirmation disabled.
- Sign out, then sign in with the same credentials.

Expected result:
- Sign up continues when Supabase returns a session.
- Sign in works with existing credentials.
- Gentle error appears for invalid credentials.

Supabase table:
- `auth.users`

## 4. Session Persistence After Restart

Steps:
- Sign in successfully.
- Fully close the app.
- Reopen the app.

Expected result:
- User remains signed in.
- Auth screen is not shown again.
- No startup flicker to logged-out screens.

Supabase table:
- None.

## 5. Profile Creation

Steps:
- Complete all profile setup steps.
- Enter optional age, weight kg, and height cm.
- Finish setup.

Expected result:
- Profile saves locally and remotely.
- App opens Home after setup.

Supabase table:
- `users_profile`

## 6. Profile Restore After Restart

Steps:
- Complete profile setup.
- Fully close and reopen the app.
- Open Profile tab.

Expected result:
- Saved profile is shown.
- User is not sent back to profile setup.

Supabase table:
- `users_profile`

## 7. BMI Visibility

Steps:
- During profile review, check BMI card.
- Open Profile tab and check BMI card.
- Open Home.

Expected result:
- BMI appears on Review Profile and Profile only.
- BMI does not appear on Home.

Supabase table:
- None.

## 8. Home Screen Layout

Steps:
- Open Home on a real iPhone.
- Scroll from top to bottom.

Expected result:
- Recommended Today appears above the radar chart.
- Radar chart is large and readable.
- Category cards do not clip.
- Bottom tabs do not cover content.

Supabase table:
- None.

## 9. Recommended Today

Steps:
- Note the recommended workout.
- Complete that workout.
- Return to Home.

Expected result:
- Recommendation can rotate after completion.
- Card remains visual and not text-heavy.

Supabase table:
- None.

## 10. 7-Category Radar Chart

Steps:
- Open Home and Progress.
- Compare radar values before and after a completed workout.

Expected result:
- Radar displays seven categories.
- Relevant category score increases after completion.

Supabase table:
- `user_category_scores`

## 11. Workout Start

Steps:
- Open a category.
- Open a workout detail screen.
- Tap Start.

Expected result:
- Start button is visible near top.
- Timer opens without delay or crash.

Supabase table:
- None.

## 12. Timer Behavior

Steps:
- Start a workout.
- Test pause/resume.
- Toggle voice and BGM if available.
- Exit and restart another workout.

Expected result:
- Timer remains visible.
- Pause/resume works.
- Audio controls do not overlap.
- BGM/voice stop when leaving.

Supabase table:
- None.

## 13. Exercise / Rest Flow

Steps:
- Let the workout run through exercise and rest steps.
- Watch exercise image changes and rest screen.

Expected result:
- Exercise image matches current exercise.
- Rest shows Rest/Repos and does not show previous exercise as active.
- No timing changes from expected workout flow.

Supabase table:
- None.

## 14. Workout Completion

Steps:
- Finish a workout normally.
- Observe completion screen.

Expected result:
- Completion screen shows normal session points.
- Camera bonus is not shown.
- Score updates locally.

Supabase table:
- None directly; see next tests.

## 15. `workout_sessions` Sync

Steps:
- Complete a workout while signed in.
- Open Supabase Table Editor.
- Filter by current `user_id`.

Expected result:
- One new row is created.
- Row includes duration_seconds, points, source, completed_at, and workout reference/local_workout_id.
- No duplicate row from re-render.

Supabase table:
- `workout_sessions`

## 16. 7-Category Score Update

Steps:
- Complete workouts in different categories.
- Check score values in the app.
- Check Supabase score row.

Expected result:
- Correct category increases.
- Supabase row matches local score state after sync.

Supabase table:
- `user_category_scores`
- `score_history`

## 17. Free User 1-Workout-Per-Day Limit

Steps:
- Use a Free account.
- Complete one workout.
- Try to start another workout the same local day.

Expected result:
- Second workout is blocked or routes to Paywall/upgrade prompt.
- Home, Profile, Settings, and Progress remain accessible.

Supabase table:
- `workout_sessions` if first workout synced.

## 18. Pro Dev Flag Behavior

Steps:
- Enable Pro through current local/dev purchase flow.
- Complete more than one workout in the same day.
- Open Pro Hub, 7-Day Plan, and Progress Charts.

Expected result:
- Pro can complete unlimited workouts.
- Pro sections are unlocked.
- Prices are unchanged.

Supabase table:
- `workout_sessions`
- `user_category_scores`

## 19. Feedback Submission

Steps:
- Open Settings.
- Open Help and feedback.
- Submit each feedback type with a valid message.

Expected result:
- Success message appears.
- UI remains senior-friendly.
- No private profile fields are included automatically.

Supabase table:
- `feedback_submissions`

## 20. `feedback_submissions` Sync

Steps:
- Submit feedback while signed in.
- Check Supabase row.
- Sign out and test feedback only if route is available signed out.

Expected result:
- Signed-in feedback includes `user_id`.
- Signed-out feedback works only if schema allows nullable `user_id`; otherwise a gentle sign-in message appears.

Supabase table:
- `feedback_submissions`

## 21. Settings

Steps:
- Open Settings.
- Change language.
- Open Ad preferences.
- Open Pro Hub.
- Test voice/BGM toggles.

Expected result:
- All settings screens open.
- No text clipping.
- Ad choice can be changed.
- No camera option appears in normal MVP flow.

Supabase table:
- None.

## 22. Sign Out

Steps:
- Sign out from Settings.
- Fully close and reopen the app.

Expected result:
- Supabase session is cleared.
- App returns safely to auth/setup flow.

Supabase table:
- None.

## 23. Logged-Out Fallback Behavior

Steps:
- Use the app while signed out where possible.
- Try profile/workout/feedback flows allowed by current navigation.

Expected result:
- App does not crash.
- Local fallback works where designed.
- Signed-in-only actions show gentle guidance.

Supabase table:
- None unless signed in.

## 24. No Camera Usage

Steps:
- Navigate Home, Profile, Progress, Settings, workout detail, timer, completion.
- Watch for camera permission prompts or camera buttons.

Expected result:
- No camera permission is requested.
- No Camera Bonus text appears.
- `ENABLE_CAMERA_BONUS` remains false.

Supabase table:
- None.

## 25. No Private Data In Sharing

Steps:
- Open Progress.
- Use Share progress.
- Review share sheet text before sending.

Expected result:
- Share text includes only general progress/score/badge if available.
- Share text does not include age, sex, weight, height, BMI, profile details, or detailed health history.

Supabase table:
- None.
