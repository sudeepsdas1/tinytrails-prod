# Human intervention log

Status: OPEN until verified.

| # | Task | Blocks | Status |
| --- | --- | --- | --- |
| 1 | EAS login and `eas init` (project 5f147ac8-..., owner udeedas-team) | EAS builds | DONE, verified with `eas whoami` and app.json |
| 2 | Choose the Android package name (e.g. `com.yourcompany.udeedas`); set `android.package` and `ios.bundleIdentifier` in `apps/mobile/app.json`. Cannot change after the first Play release | Builds, Google/Firebase config | DONE: `com.tinytrails.app` (matches Firebase files) |
| 3 | Google Cloud: create a **Web** OAuth client; ID is in `.env`. Still to confirm: the Web client secret is entered in Supabase Google provider settings | Google sign-in | PARTIAL |
| 4 | Create an **Android** OAuth client using package `com.tinytrails.app` and the SHA-1 of the EAS preview signing key (`55:FB:8F:00:73:CD:3A:9B:3D:84:B7:98:28:A4:C6:66:44:60:CF:76`). The Play release key will differ (Phase 10) | Google sign-in on Android | DONE by user (2026-12-16); verify on phone |
| 5 | Supabase -> Connect: `DATABASE_URL` is set in `apps/api/.env`; not yet tested against the database | API database access | UNVERIFIED |
| 6 | Firebase: add the Android app with the final package name and download `google-services.json` to `apps/mobile` both files are in `apps/mobile` and referenced in app.json (gitignored) | Analytics, Crashlytics, FCM | DONE; EAS needs them as file env vars for cloud builds |
| 7 | Google Play Console developer account | Release | OPEN |
| 8 | Rotate the Supabase secret key and Google client secret that were pasted into chat | Security hygiene | OPEN |
| 9 | Update Node.js on this PC to 22.13 or newer (currently 22.12.0). Expo prints "outdated and unsupported"; builds still ran, but later SDK steps may fail | Mobile tooling | OPEN |
| 10 | Follow `docs/setup-auth.md`: Supabase URL config, email provider, Google provider (client IDs and secret), consent screen. Apple later | Sign-in (Phase 5) | OPEN |
| 11 | Decide a database backup plan and data region (EU West is in use) | Launch | OPEN |
| 12 | Add your own SMTP provider in Supabase before launch (default sender is rate-limited) | Magic-link email at scale | OPEN |
| 13 | ~~Edit email templates for `{{ .Token }}`~~ | Email sign-in | NOT NEEDED: email sign-in removed from the app (parents use Google, Apple on iOS) |
| 14 | Provide public URLs for the Privacy Policy and Terms, and have both reviewed legally. The consent screen currently has no link and its wording is a draft | Consent screen, store listing | OPEN |
| 15 | Build a development build with `eas build --profile development --platform android` and install it on a phone to test sign-in, the parental gate and onboarding. Needs `eas.json` (Phase 10 creates it; can be pulled forward) | On-device verification of Phase 5 | OPEN |
| 16 | Firebase project, `GOOGLE_SERVICES_JSON` file variable on EAS, Crashlytics, FCM service account JSON on Render, hourly Render cron job: follow `docs/setup-firebase.md` | Server pushes, analytics, crash reports | OPEN |
| 17 | Render deployment of the API: follow `docs/deploy-api.md`; then set `EXPO_PUBLIC_API_BASE_URL` on EAS and rebuild | Cloud sync, streak truth, Explorers board | OPEN |
| 18 | Kids Category / Families decisions and forms: see `docs/kids-policy-check.md` | Store approval | OPEN |
| 19 | Listen to `tools/voice/out/listen.html`, pick a voice, then in Supabase Storage create a **public** bucket `voice` and upload that voice's `manifest.json` and `clips` folder (add no write policy) | Recorded voice in the app | OPEN |
| 19a | **Update to item 19 (H2):** the voice now lives under `voice/h2/`. Upload `tools/voice/out/h2/manifest.json` to `voice/h2/manifest.json` and the whole `tools/voice/out/h2/clips` folder to `voice/h2/clips/` (1,504 `.m4a`, 16 MB). The old `voice/manifest.json` and `voice/clips/` can be deleted | Recorded voice | OPEN |
| 20 | Review and apply `supabase/migrations/20261220000100_leaderboard_nickname_unique.sql` (unique leaderboard nicknames): `npx supabase@latest db push --remote="$env:DATABASE_URL" --dry-run`, then `--yes`. The leaderboard works without it, but two children could pick the same nickname | Leaderboard | OPEN |
| 21 | One native build carrying `expo-updates`, the recorded-voice playback and everything in H2 tasks 4 to 13, then install and test on a phone. After that, JavaScript changes go out with `publish-update.mjs` | All on-device testing | OPEN |
| 22 | Fill the bracketed placeholders in `apps/mobile/src/features/legal/documents.ts` (company, contact, deletion route, purchases, liability) and get a lawyer to review the Privacy Policy and Terms | Release | OPEN |
| 23 | Pick the welcome tagline in `apps/mobile/src/features/onboarding/brand.ts` (three options listed there) | Welcome screen | OPEN |
| 24 | The leaderboard and Explorers data come from `explorers_view`: confirm on a phone that a second account can see a first account's nickname after both opt in | Leaderboard | OPEN |
| 25 | Supply real story, song, rhyme and pretend-play text for the generic cards (Picture story, Action rhyme, Finger fun, Help the friend, ...): see `packages/content/level1/import-report.md` | Content | OPEN |


26. **Firebase file in EAS (for crash reports).** `cd apps/mobile`, then
    `npx eas-cli@latest env:create preview --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility sensitive`.
    After that, build without `TT_CLOUD_CONFIG`. Until then, builds need `$env:TT_CLOUD_CONFIG = "1"` (PowerShell) before `eas build`, or the runtime version check fails.
27. **Upload the second voice batch.** Supabase Storage, bucket `voice`, folder `h2`: upload `tools/voice/out/h2/upload-2/manifest.json` (replace the old one) and the 220 files in `tools/voice/out/h2/upload-2/clips/` into `h2/clips/`. The bucket should then hold 1,724 clips.
28. **Upload the gift voice batch.** Supabase Storage, bucket `voice`, folder `h2`: upload `tools/voice/out/h2/upload-6/manifest.json` (replace the old one) and the 47 files in `tools/voice/out/h2/upload-6/clips/` into `h2/clips/` (the buddy's gift and trophy lines, such as "Wow! A bouncy ball for you!"). Do batch 5 (`upload-5`, 75 clips) first if it is not up yet; this manifest includes both. Until then those lines are silent; nothing breaks.
29. **Gifts and trophies on the leaderboard.** Review and apply `supabase/migrations/20261225000100_explorers_gifts_trophies.sql`: `npx supabase@latest db push --remote="$env:DATABASE_URL" --dry-run`, then `--yes`. It only replaces `explorers_view` (adds `gifts` and `trophies` columns at the end; same grants). Until then the board shows 0 gifts and 0 trophies for real entries. In PowerShell, first set the address for this window only: `$env:DATABASE_URL = 'postgresql://...'` (single quotes, so a `$` in the password is kept). A plain `"$DATABASE_URL"` is empty in PowerShell. To load it from `apps/api/.env` without pasting: `$env:DATABASE_URL = ((Select-String -Path apps\api\.env -Pattern '^\s*DATABASE_URL\s*=' | Select-Object -First 1).Line -replace '^\s*DATABASE_URL\s*=\s*', '').Trim().Trim('"').Trim("'")`. (`--db-url` still works but is deprecated.)
30. **Upload the story voice batch.** Supabase Storage, bucket `voice`, folder `h2`: upload `tools/voice/out/h2/upload-7/manifest.json` (replace the old one) and the 334 files in `tools/voice/out/h2/upload-7/clips/` into `h2/clips/` (the narration and questions of the three Stories and Rhymes samples). Do batches 5 and 6 first if they are not up yet; this manifest includes them. Until then a story reads its words on screen and waits the reading time for each line, so it still plays through.
31. **Upload the warmer story voice batch.** Supabase Storage, bucket `voice`, folder `h2`: first upload the 187 files in `tools/voice/out/h2/upload-8/clips/` into `h2/clips/` (184 story sentences read slower, at speed 0.82, with a warm EQ, plus 3 trophy lines), then upload `tools/voice/out/h2/upload-8/manifest.json` (replace the old one). Do batches 2 to 7 first if they are not up yet; this manifest includes all of them. Until then stories keep the batch 7 voice, which still works.
