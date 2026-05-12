export const ENABLE_DEVELOPER_JAPANESE = true;
// Disabled for MVP. Revisit with on-device pose detection and privacy review.
export const ENABLE_CAMERA_BONUS = false;
// Temporary screenshot mode. Set back to false to restore "exit workout = no points".
export const TEMP_AWARD_POINTS_ON_WORKOUT_EXIT_FOR_SCREENSHOTS = true;
// Temporary screenshot mode. Set back to false to show the user's real points again.
export const TEMP_USE_SCREENSHOT_POINTS_178 = true;
export const TEMP_SCREENSHOT_CATEGORY_POINTS_178 = {
  posture: 31,
  legs: 22,
  balance: 29,
  flexibility: 19,
  breathing: 34,
  core: 18,
  cardio: 25,
} as const;
