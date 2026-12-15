# Human intervention log

Status: OPEN until verified.

| # | Task | Blocks | Status |
| --- | --- | --- | --- |
| 1 | EAS login and `eas init` (project 5f147ac8-..., owner udeedas-team) | EAS builds | DONE, verified with `eas whoami` and app.json |
| 2 | Choose the Android package name (e.g. `com.yourcompany.udeedas`); set `android.package` and `ios.bundleIdentifier` in `apps/mobile/app.json`. Cannot change after the first Play release | Builds, Google/Firebase config | DONE: `com.tinytrails.app` (matches Firebase files) |
| 3 | Google Cloud: create a **Web** OAuth client; ID is in `.env`. Still to confirm: the Web client secret is entered in Supabase Google provider settings | Google sign-in | PARTIAL |
| 4 | Create an **Android** OAuth client using the package name and the SHA-1 of the EAS signing key | Google sign-in on Android | OPEN (needs #1, #2) |
| 5 | Supabase -> Connect: `DATABASE_URL` is set in `apps/api/.env`; not yet tested against the database | API database access | UNVERIFIED |
| 6 | Firebase: add the Android app with the final package name and download `google-services.json` to `apps/mobile` both files are in `apps/mobile` and referenced in app.json (gitignored) | Analytics, Crashlytics, FCM | DONE; EAS needs them as file env vars for cloud builds |
| 7 | Google Play Console developer account | Release | OPEN |
| 8 | Rotate the Supabase secret key and Google client secret that were pasted into chat | Security hygiene | OPEN |
| 9 | Update Node.js on this PC to 22.13 or newer (currently 22.12.0). Expo prints "outdated and unsupported"; builds still ran, but later SDK steps may fail | Mobile tooling | OPEN |
| 10 | Follow `docs/setup-auth.md`: Supabase URL config, email provider, Google provider (client IDs and secret), consent screen. Apple later | Sign-in (Phase 5) | OPEN |
| 11 | Decide a database backup plan and data region (EU West is in use) | Launch | OPEN |
| 12 | Add your own SMTP provider in Supabase before launch (default sender is rate-limited) | Magic-link email at scale | OPEN |
| 13 | **Edit the "Magic Link" and "Confirm signup" email templates to include `{{ .Token }}`** (see `docs/setup-auth.md` section 2). Without this, email sign-in cannot complete | Email sign-in | OPEN, blocks Phase 5 sign-in on a real phone |
| 14 | Provide public URLs for the Privacy Policy and Terms, and have both reviewed legally. The consent screen currently has no link and its wording is a draft | Consent screen, store listing | OPEN |
| 15 | Build a development build with `eas build --profile development --platform android` and install it on a phone to test sign-in, the parental gate and onboarding. Needs `eas.json` (Phase 10 creates it; can be pulled forward) | On-device verification of Phase 5 | OPEN |
