# Exercise Illustrations

This folder is prepared for future real exercise illustrations.

Current behavior:
- `illustrationMap.ts` provides metadata for each exercise.
- Category-level 3D illustration keys are prepared first:
  - `posture_3d` -> `src/assets/illustrations/posture_3d.png`
  - `legs_3d` -> `src/assets/illustrations/legs_3d.png`
  - `balance_3d` -> `src/assets/illustrations/balance_3d.png`
  - `flexibility_3d` -> `src/assets/illustrations/flexibility_3d.png`
  - `breathing_3d` -> `src/assets/illustrations/breathing_3d.png`
  - `core_3d` -> `src/assets/illustrations/core_3d.png`
  - `cardio_3d` -> `src/assets/illustrations/cardio_3d.png`
- `ExerciseIllustration` draws a safe pictogram fallback when no real asset exists.
- Real PNG/SVG files can later be added here and mapped by `illustrationKey` in `illustrationAssets.ts`.
- If an asset is not mapped, the app shows the pictogram fallback.

Keep future assets calm, clear, high-contrast, and suitable for elderly users.
