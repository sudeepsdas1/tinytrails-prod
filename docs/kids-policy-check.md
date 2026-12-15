# Kids Category and Families policy check (working notes, not legal advice)

Tiny Trails is aimed at children aged 2 to 4, so it will be reviewed under Apple's **Kids Category**
(App Store Review Guidelines 1.3 and 5.1.4) and Google Play's **Families** policies (including the
Designed for Families requirements). The points below are my reading from memory of those policies;
**check them against the current policy text before submitting**, and have a lawyer review the
privacy policy. Items marked DECISION need you.

## What the app already does
- No ads, no in-app chat, no social sharing, no links out from child screens.
- Parent area, settings and anything external sit behind the parental gate.
- Collects only first name or nickname, birth month and year, and an avatar for the child.
- Analytics and crash reports are **off by default**, parent-controlled, anonymous and whitelisted; no
  advertising id is read (the `AD_ID` permission is blocked; Firebase ad features are off).
- Photos stay on the device.
- Account deletion exists in the API (`DELETE /v1/account`).

## Needs a decision or action
| # | Item | Why it matters | Status |
| --- | --- | --- | --- |
| 1 | **DECISION: Is Firebase Analytics acceptable for the Families / Kids declarations?** Apple's Kids Category restricts third-party analytics in a kids app. Google's Families policy expects SDKs in a kids app to be suitable for children. | Rejection risk. The safest launch is to ship with analytics and Crashlytics **compiled in but off by default** (as built), or to leave Analytics out and keep only Crashlytics. | OPEN |
| 2 | **DECISION: Crash reports on by default or opt-in?** Currently opt-in, together with analytics. | Opt-in is the cautious choice for a kids app. | Built as opt-in |
| 3 | Data safety form (Google) and App Privacy details (Apple) must match what the app does, including Supabase (account email, child first name, birth month and year) and Firebase if enabled. | Misstatements cause rejection. | OPEN: fill in before release |
| 4 | **Privacy policy and terms URLs** and a clear explanation of parental consent for the child profile. | Required by both stores. | OPEN (human-intervention item 14) |
| 5 | **Verifiable parental consent.** The app records a checkbox with a version and time. Whether that is enough in each launch market (COPPA in the US, UK/EU GDPR-K, India's DPDP Act) needs legal review. | Legal. | OPEN |
| 6 | Google Sign-In and Apple Sign-In are used by **parents** only, behind the parent flow, not on child screens. Confirm the stores accept this for a Families app. | Review risk. | OPEN |
| 7 | **Target audience declaration**: choose "ages 5 and under" in Play Console; Kids Category age band "5 and under" on Apple. | Required. | OPEN |
| 8 | Push notifications go to the parent's device only, never mention a child's name, and are opt-in (permission requested only on a parent screen). | Good practice for kids apps. | Built |
| 9 | Third-party SDK list: Supabase client, Google Sign-In, Expo modules, React Native Firebase (App, Messaging, Analytics, Crashlytics). Check each against the Families SDK expectations. | Review risk. | OPEN |
| 10 | Apple requires a **parental gate** before external links and purchases. The gate is a multiplication question with lockout; confirm it satisfies the reviewer. | Apple 1.3 / 5.1.4. | Built; confirm |
| 11 | Subscriptions (planned) must be behind the gate and follow each store's kids billing rules. | Not built yet. | OPEN |
