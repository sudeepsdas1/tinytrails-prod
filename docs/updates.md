# Sending changes without a new APK (EAS Update)

A build made after 2026-12-17 checks for an update when it opens, downloads it in the background and
uses it **the next time it opens** (so close and reopen the app twice after publishing). Builds made
earlier cannot receive updates.

```bash
cd apps/mobile
node scripts/publish-update.mjs "what changed"
```

This publishes to the `preview` channel (test builds). Publishing does not use build credit.

## Update or new build?

| Change | What is needed |
| --- | --- |
| Screens, activities, text, colours, curriculum, art (SVG), bug fixes in TypeScript | Update |
| New or upgraded native library, app permissions, app icon or splash, Firebase setup, `app.json` / `app.config.ts` / `eas.json` settings | New build |
| Recorded voice lines | Neither: upload to storage (docs/voice-audio.md) |

The app's `runtimeVersion` is a fingerprint of its native parts, so an update that needs a new build
is not delivered to the old one. After each new build, confirm this PC computes the same
fingerprint before relying on updates:

```bash
npx eas-cli@latest fingerprint:compare --build-id <build id>
```

## Keeping build use low

1. Publish an update whenever the change allows it.
2. Collect test notes and fix them together before the next build.
3. If Expo build credit runs short, build on GitHub Actions with `eas build --local` (not set up).
4. A paid Expo plan is a last resort and is the owner's decision.

## Privacy

On opening, the app asks `u.expo.dev` for an update, sending the platform, app version, channel and a
random install id. No child or parent data. Include this in the store data-safety answers.

## Updates and the Firebase file

`eas update` does not pass the EAS file variable `GOOGLE_SERVICES_JSON` to the app config. Without it,
Firebase looks switched off and the update's runtime fingerprint differs from the installed build, so
phones never receive the update. `scripts/publish-update.mjs` therefore uses the local
`apps/mobile/google-services.json` (gitignored; the same file as the EAS variable). Keep that file on
the PC that publishes updates. If the published "Runtime version" differs from the build's, compare
with `npx eas-cli@latest fingerprint:compare --build-id <build id>`.
