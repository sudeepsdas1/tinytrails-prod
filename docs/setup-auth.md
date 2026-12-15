# Auth setup (Supabase, Google, Apple, email)

Parents sign in. Children never do; they are profiles under a parent. These steps need your accounts, so Claude cannot do them. Mark each as verified in `docs/human-intervention.md` only after you have tested it.

Project: `xrwemduaemqulregygil` (Supabase dashboard -> Authentication).

## 1. URL configuration
Authentication -> URL Configuration:
- **Site URL:** the app scheme `udeedas://` is not a valid site URL for some flows, so use your future website or privacy-policy URL. Until you have one, use `https://xrwemduaemqulregygil.supabase.co`.
- **Redirect URLs** (add all):
  - `udeedas://**`
  - `exp+udeedas://**` (development builds)
  - `exp://**` (Expo Go, development only; remove before launch)

## 2. Email (magic link)
Authentication -> Sign In / Providers -> Email:
- Enable the Email provider.
- Turn **on** "Confirm email" and use magic link / one-time code sign-in. Passwords are optional; magic link avoids a parent choosing and forgetting passwords.
- Set OTP expiry to 3600 seconds or less.
- Authentication -> Emails: change the templates so they say "Tiny Trails" and contain no child information. Supabase's built-in email sender is rate-limited (a few emails per hour). **Before launch, add your own SMTP provider** (Authentication -> SMTP Settings), for example Resend, SendGrid or Amazon SES.

### Required: show the code in the emails
The app signs parents in by typing a 6-digit code, not by opening a link. Supabase's default emails contain only a link, so **sign-in by email will not work until you change two templates**.
Authentication -> Emails -> Templates. Edit **both** "Magic Link" (existing users) and "Confirm signup" (new users) so the body contains the code, for example:

```
<h2>Your Tiny Trails code</h2>
<p>Type this code in the app: <strong>{{ .Token }}</strong></p>
<p>If you did not ask for this, you can ignore this email.</p>
```
Also check Authentication -> Sign In / Providers -> Email -> "Email OTP Length" is 6.

## 3. Google
You already have the Web client ID and the iOS client ID in `apps/mobile/.env`.
1. Google Cloud Console -> APIs and Services -> Credentials. Confirm three OAuth clients exist: **Web**, **iOS** (bundle id `com.tinytrails.app`) and **Android** (package `com.tinytrails.app` plus the SHA-1 of the signing key).
2. The Android client needs the SHA-1 of the EAS signing key, which exists only after the first EAS Android build (`eas credentials`). Until then Android Google sign-in cannot work.
3. OAuth consent screen: set the app name, support email, privacy policy URL, and publish it (a screen left in "Testing" only works for listed test users).
4. Supabase -> Authentication -> Providers -> Google: enable it; **Client IDs** = Web client ID, iOS client ID and Android client ID, comma separated, Web first; **Client Secret** = the Web client's secret. The secret is entered only here. Never put it in the app or in a file in this repo.
5. Redirect URI to add in the Google **Web** client: `https://xrwemduaemqulregygil.supabase.co/auth/v1/callback`.

## 4. Apple (iOS only, needed for App Store; skip for the Android-first launch)
Requires an Apple Developer account. Create an App ID with Sign in with Apple, a Services ID, and a key; then enter the Services ID, Team ID, Key ID and the key contents in Supabase -> Providers -> Apple. Apple client secrets expire every 6 months and must be regenerated.

## 5. Settings to check
- Authentication -> Sign In / Providers -> **Allow new users to sign up:** on.
- **Anonymous sign-ins:** off.
- Authentication -> Rate Limits: leave the defaults at launch and review them with real traffic.
- Authentication -> Sessions: leave on the default (access token 1 hour, refresh token rotation on).
- Project Settings -> API: note that the project uses signing keys (JWKS). The API verifies tokens with the public keys at `https://xrwemduaemqulregygil.supabase.co/auth/v1/.well-known/jwks.json` (Phase 8).
- Project Settings -> API Keys: the **secret key** only ever goes in `apps/api/.env` and Render's environment. If it was pasted anywhere else (chat, email), rotate it now.

## 6. Verify
1. Run `eas build` for a development build, open it, and sign in with email; check that a row appears in `public.parents` (Table Editor).
2. Sign in with Google; check the same.
3. Create a child profile in the app and check `public.child_profiles` and `public.streaks`.

## Notes
- Sign-up automatically creates the `parents` and `reminder_settings` rows (database trigger).
- Deleting a user in Authentication -> Users removes all their data (cascade). The in-app "delete my account" button will call the API, which does the same with the service key.
- Parental consent: the app records `parents.consented_at` and `consent_version` after the consent screen (Phase 5). Which consent method is legally sufficient in each launch market needs human legal review.
