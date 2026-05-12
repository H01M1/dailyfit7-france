# Remove Developer Japanese Preview

Japanese is a developer-only preview language for internal review. It is not a public production language for DailyFit7 France.

## Disable Before Release

1. Open `src/config/developerFeatures.ts`.
2. Set:

```ts
export const ENABLE_DEVELOPER_JAPANESE = false;
```

When this flag is `false`, Japanese is hidden from language selection and Settings.

## Optional Full Removal

After disabling the flag, Japanese code can be removed later:

- Remove the `ja` object from `src/i18n/translations.ts`.
- Remove Japanese labels from local profile/workout helper label maps if desired.
- Remove Japanese-specific text from `SettingsScreen`.
- Remove this document once the cleanup is complete.

## Production Checklist

- `ENABLE_DEVELOPER_JAPANESE` is `false`.
- Japanese does not appear on the language selection screen.
- Japanese does not appear in Settings.
- App Store metadata remains French-focused.
- `npm run typecheck` passes.
