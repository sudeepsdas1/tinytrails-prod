# Firebase setup (Phase 9)

Firebase gives Tiny Trails server pushes (Cloud Messaging), anonymous counts (Analytics) and crash
reports (Crashlytics). The code is in place, but **nothing is live until you do the steps below**.
Until then the app builds and runs normally: `app.config.ts` switches the Firebase plugins on only
when a `google-services.json` is supplied, and every Firebase call is wrapped so it does nothing
when Firebase is absent (for example in Expo Go or a build made before this setup).

## What is built
| Part | Where | Notes |
| --- | --- | --- |
| Daily reminder | `apps/mobile/src/features/notifications/reminder.ts` | A **local** weekly-repeating notification at the parent's chosen time. Works offline, needs no Firebase. Rescheduled quietly at app start; the permission prompt appears only on Grown-ups when a parent turns the reminder on. The text never contains a child's name. |
| Push registration | `.../notifications/push.ts` | Registers the parent's device token with `PUT /v1/push-tokens`. Parent device only, never linked to a child. |
| Streak-at-risk push | `apps/api/app/routers/jobs.py`, `app/push.py` | `POST /v1/internal/jobs/streak-at-risk` with `X-Job-Secret`. Sends one nudge in the 19:00 hour of the parent's time zone when a live streak has not been played today and reminders are on. Dead tokens are removed. |
| Analytics and crashes | `.../features/analytics/analytics.ts` | **Off until a parent switches it on** (Grown-ups > Help improve Tiny Trails). Only whitelisted events: `parent_screen_view`, `chapter_completed` (level and day number), `reminder_changed`. No names, no free text, no profile ids, no advertising id. |
| Safe defaults | `apps/mobile/firebase.json`, `app.config.ts` | Auto-collection, advertising id, SSAID, ad storage, ad user data and ad personalisation are all off. The `AD_ID` permission is blocked in the Android manifest. |

## Steps you do (human)
1. Go to https://console.firebase.google.com and create a project (for example "Tiny Trails").
   When asked, **turn Google Analytics off for now**, or if you turn it on, do not enable
   "Google signals" or advertising features. You can enable Analytics later (see the policy list).
2. Add an **Android app** with package name `com.tinytrails.app` and the EAS signing SHA-1
   `55:FB:8F:00:73:CD:3A:9B:3D:84:B7:98:28:A4:C6:66:44:60:CF:76`. Download `google-services.json`.
3. Give the file to EAS (it must not be committed):
   - `cd apps/mobile`
   - `npx eas-cli@latest env:create preview --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility sensitive`
   - Repeat with `production` later.
   - For a local build, keep the file at `apps/mobile/google-services.json` (it is gitignored).
4. In the Firebase console enable **Crashlytics** (Release & Monitor > Crashlytics) and, if you want
   analytics, **Analytics**. Cloud Messaging is on by default.
5. For server pushes: Project settings > Service accounts > Generate new private key. Put the whole
   JSON, as one line, into the Render environment variable `FIREBASE_SERVICE_ACCOUNT_JSON`. Treat it as a secret.
6. Create a Render **Cron Job** that runs once an hour and calls the API, for example:
   `curl -fsS -X POST -H "X-Job-Secret: $INTERNAL_JOB_SECRET" https://<your-api>.onrender.com/v1/internal/jobs/streak-at-risk`.
   `INTERNAL_JOB_SECRET` is generated for you by `render.yaml`.
7. Rebuild the app with EAS (`preview` profile). This needs a real build; Firebase does not work in Expo Go.
8. For iOS later: add an iOS app, download `GoogleService-Info.plist`, add the Apple Push key in
   Firebase, and enable Push Notifications on the App ID. Needs an Apple Developer account.

## Not verified yet
- No build with Firebase has been made or run. The first build after step 3 may need fixes.
- Server pushes have been tested only with a fake sender. Nothing has been sent through FCM.
- Local reminders have not been tried on a real phone.
