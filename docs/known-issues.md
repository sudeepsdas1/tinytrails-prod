# Known issues and gaps

Updated 2026-12-16 (end of Phase 5).

## Not verified on a real device
- Nothing has been run on a phone or emulator. Type-check, lint, 30 unit and component tests, the Android bundle export, and an end-to-end test of the Supabase calls pass, but screens have not been looked at on a device.
- Google sign-in, Apple sign-in and fonts are unverified until a development build exists (human-intervention items 13 and 15).

## Not built yet
- **Account deletion** in the app. Needed for Google Play and the App Store before release. Planned with the API (Phase 8). The consent copy deliberately does not promise it yet.
- **Reminders:** the time is saved to the account, but no phone notification is scheduled (Phase 9).
- **Trail map and day player:** the home screen is a placeholder (Phase 6).
- **Privacy policy and terms links** on the consent screen (human-intervention item 14).
- **Parental consent method:** a checkbox is recorded with a version and timestamp. Whether that is legally enough in each launch market needs legal review.
- **Offline use:** account setup needs the internet. Progress sync and offline play are Phase 6 and 8.

## Assumptions to confirm
- Level rule by age (plan Q9) and what happens on missed days (Q11, Q12).
- Apple sign-in appears only on iOS and needs an Apple Developer account.

## Technical notes
- ESLint is pinned to v9 (v10 breaks the React lint plugin).
- Node 22.12 is below Expo's required 22.13 (human-intervention item 9).
