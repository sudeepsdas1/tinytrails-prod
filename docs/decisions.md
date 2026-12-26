# Decisions log

- 2026-12-15: pnpm workspace uses `node-linker=hoisted` (`.npmrc`) because Expo/Metro expects a flat node_modules.
- 2026-12-15: ESLint pinned to v9 in `apps/mobile`; ESLint 10 crashes `eslint-plugin-react` (via `eslint-config-expo`).
- 2026-12-15: App slug `udeedas`, display name "Tiny Trails", URL scheme `udeedas`.
- 2026-12-15: Env vars use the `EXPO_PUBLIC_` prefix (not `NEXT_PUBLIC_`), since the app is Expo.
- 2026-12-15: Expo template starter screens and components removed; replaced by a placeholder home screen.
- 2026-12-16: Phase 2 content package validates in scripts and tests, not at runtime (loader casts). 148 "concept" image keys are flagged for code-rendered cards instead of illustrations (pending approval).
- 2026-12-16: `tsx` and `@types/node` and `typescript` added as dev dependencies of `packages/content` for the validate script and tests; `zod` for the schema.
- 2026-12-16: Illustrations are rendered from SVG source strings with `SvgXml` (react-native-svg). `scripts/build.ts` bundles `art/**/*.svg` into `src/generated/sources.ts`; silhouette mode is a colour replacement, so no second set of files is needed.
- 2026-12-16: `@resvg/resvg-js` is a dev dependency of `packages/art` only, used to render PNG contact sheets for review. Not in the app bundle.
- 2026-12-16: Body-part illustrations are drawn without a skin-tone background patch so the silhouette reads as the body part, not a blob. Skin tones rotate across body, people and UI art.
- 2026-12-16: Trail pieces are in `scenes/` (paths, signpost) and `nature/` (tree, hill, bush, flowers, pond) with a `trail_` prefix; buddies are `animals/buddy_<animal>`; UI icons are in `ui/`. The 8 buddies follow the prototype's animals (lion, bunny, panda, fox, owl, elephant, koala, tiger).
- 2026-12-16: Migrations applied to the Supabase project with the Supabase CLI (`db push --db-url`), which tracks history in `supabase_migrations`. First migration set left `authenticated` and `service_role` without table privileges (this project no longer auto-grants) and gave them TRUNCATE; RLS integration tests caught it and `20261216000400_grants.sql` fixed it. New tables get no automatic access.
- 2026-12-16: `explorers_view` runs with the owner's rights on purpose (aggregates across families), exposes only nickname, buddy and counts, and is granted to signed-in users only.
- 2026-12-16: Added `psycopg` (dev) to `apps/api` for the RLS integration tests, and `httpx`/`psycopg` use in the seed script. The password in `DATABASE_URL` is percent-encoded because it contained an `@`.
- 2026-12-16: Seed script exists (`apps/api/scripts/seed_test_parent.py`) but has not been run; it creates a test user in the live project and needs `--confirm`.
- 2026-12-16: Phase 5 design system lives in `apps/mobile/src/theme/tokens.ts` and `src/components/ui`. Font: Nunito (`@expo-google-fonts/nunito`). Dark text on orange buttons for contrast.
- 2026-12-16: Sessions are stored in the OS keystore (expo-secure-store), split into chunks to fit its 2 KB limit.
- 2026-12-16: Email sign-in uses a 6-digit code typed in the app (no deep-link handling). Google uses `@react-native-google-signin` with `signInWithIdToken`; Apple is iOS-only. Both load native modules on demand and show a clear message in Expo Go.
- 2026-12-16: Level rule (assumption, plan Q9 unanswered): under 36 months starts Level 1, 36 to 59 months starts Level 2; under 18 months or over 59 months is not accepted. Parents can change a child's level in the grown-ups area.
- 2026-12-16: We do not collect the parent's name (data minimisation). Role (mum, dad, etc.) only.
- 2026-12-16: The parental gate is a multiplication question with a 30 second lockout after 3 wrong answers; every route under `/grownups` is behind it, including deep links. The onboarding "about you" step moved to `/about-you` and the parent area to `/grownups` to avoid a route clash.
- 2026-12-16: Expo Router typed routes are switched off because they only generate while the dev server runs, which breaks plain `tsc`.
- 2026-12-16: TypeScript 6 no longer auto-loads `@types/*`; `types: ["jest", "node"]` is set in the mobile tsconfig.
- 2026-12-16: Email one-time-code sign-in removed at the owner's request. Parents sign in with Google (Android) and Apple (iOS, later). Supabase email provider can stay enabled; the app no longer uses it.
- 2026-12-16: Android test builds use the EAS `preview` profile (APK, internal distribution). Public `EXPO_PUBLIC_*` values live in the EAS `preview` environment. Firebase config files were removed from app.json until Phase 9.
- 2026-12-16 (Phase 6): Unlock is by calendar days since the child's start_date: course day N = days since start + 1; a chapter opens when its `unlock.opensOnDay` <= course day. Any open chapter can be replayed.
- 2026-12-16 (Phase 6): Local streak (assumption, plan Q11/Q12 unanswered): consecutive calendar days with at least one finished chapter; stays alive through today if yesterday was played; resets after a missed day. No freezes yet. The server recalculates in Phase 8 and becomes the source of truth.
- 2026-12-16 (Phase 6): Progress is saved on the phone first (zustand + AsyncStorage) and pushed to Supabase with upserts on the table keys, so retries are safe. Replaying a day keeps the first finish date and best stars.
- 2026-12-16 (Phase 6): Any activity component not built yet renders `StubActivity` (topic name, pictures, Next) so whole days can be played. Revision and parent-card screens are built into the player now; they become standalone components in Phase 7 batch 1.
- 2026-12-16 (Phase 6): Testing tools (play any day, pretend a later day, clear local progress) sit under Grown-ups, shown only when `EXPO_PUBLIC_DEV_MENU=true` (set on the EAS `preview` environment) or in a dev build. Must be unset for store releases.
- 2026-12-16 (Phase 6): Curriculum pictures render through `ContentImage`: drawn SVG, else a label card for concept titles, else a neutral placeholder. Art gaps are listed by `pnpm --filter @tinytrails/content art-map` (635 not drawn yet).
- 2026-12-16 (Phase 7): All 32 activity components are built (`apps/mobile/src/components/activities/<id>/`, shared pieces in `kit/`). Instead of one preview screen per component there is a single Activity preview (Grown-ups > Activity preview, test builds only) and one jest smoke test that renders every component with real curriculum topics, plus interaction tests for choice, parent_card, tap_reveal and name_builder.
- 2026-12-16 (Phase 7): Every "drag" interaction (drag_sort, drag_match, drag_build, jigsaw, name_builder) is tap-to-place: tap the piece, then its place. BUILD_SPEC allows this at age 2; it is also steadier for small hands and needs no gesture library. Real dragging can be added later if wanted.
- 2026-12-16 (Phase 7): Items for an activity come from `topic.content`, else `examples`, else the `targets` param (`itemsOf`). Randomness is seeded by topic id so a screen keeps its layout. Wrong answers never end a round and never show red.
- 2026-12-16 (Phase 7): For a `parent_card` topic the activity screen is the card, so the separate parent-card step is skipped. For `song_player`, `move_timer` and `story` the card still follows.
- 2026-12-16 (Phase 8): The API verifies a parent's Supabase token by asking Supabase Auth (`/auth/v1/user`, cached 60 s) instead of parsing JWTs, so no crypto library or signing keys are needed. It connects with the server database URL (bypasses row-level security), so every query checks ownership (`owned_profile`; others get 404). `psycopg` and `httpx` moved from dev to runtime dependencies (already in the project).
- 2026-12-16 (Phase 8): Progress sync is idempotent: a day keeps its first finish time and best stars; a topic keeps the newest `client_updated_at`. The server recalculates the streak from finished days in the parent's time zone and is the source of truth; the app shows the server number when it was calculated for today, otherwise its local one. With no `EXPO_PUBLIC_API_BASE_URL` the app syncs straight to Supabase with the same upserts.
- 2026-12-16 (Phase 8): Explorers board returns only nickname, buddy and counts, and pads with entries marked `sample: true` until there are 5 real ones.
- 2026-12-16 (Phase 9): Added `firebase-admin` (Python, for FCM) and `expo-notifications` plus the four React Native Firebase packages (all in the stack table: FCM, Firebase Analytics, Crashlytics, local scheduled notifications). `app.config.ts` enables Firebase only when a `google-services.json` exists. Streak-at-risk push goes out only in the 19:00 hour of the parent's time zone, so an hourly job sends at most one per day; no new database column was needed.
- 2026-12-16 (Phase 9): Analytics and crash reporting are opt-in (default off) and whitelisted; see `docs/kids-policy-check.md`.

## Sound (added with expo-audio)
- `expo-audio` added with the user's approval. Instrument and feedback sounds (drum, bell, shaker, tambourine, whistle, chime, boop, pop, clap) are synthesised by `apps/mobile/scripts/make-sounds.py` into `apps/mobile/assets/sounds/`. They are original, so there is no licence issue. A recorded file with the same name can replace any of them.
- `features/audio/sounds.ts` plays them and never throws. Wired into instrument pads, song_player (clap) and bubble_pop (pop).
- Not done: environment sounds for audio_choice (doorbell, animals), and recorded voice lines. `voice_answer` keeps the grown-up tap; nothing is recorded (user decision).
- Not tested on a phone: playback has only been type-checked and run through jest, where audio is skipped.

## Story scripts
- 101 stories (49 age 2 with 3 pages, 52 age 3 with 5 pages) are written in `packages/content/stories/age2.txt` and `age3.txt`, compiled by `pnpm --filter @tinytrails/content stories` into `stories.json`. The script checks every storyId in the curriculum has the right page count and ends with a question. `{childName}` is replaced with the nickname.
- Characters: Pip the bunny, Momo the bear, Rosa, Olive the owl. I invented these, so the user should review the wording. The body-safety story (`my_body_belongs_to_me_body_safety`) especially should be reviewed by the parent or an expert.
- Story pictures still use the owl placeholder illustration; the story question is read out but not yet shown as two picture options.

## Build fix
- EAS build fb37b227 failed on a manifest merge: expo-notifications and react-native-firebase/messaging both set `default_notification_color`. `app.config.ts` now adds `tools:replace="android:resource"` to it.

## Art batches (this session)
- Drew 88 new illustrations by hand-written SVG in `packages/art/scripts/draw/` (`batch1.py` to `batch4.py`, helpers in `lib.py`): common objects, animals, food, vehicles, family and helper portraits (mixed skin tones, hair and glasses).
- `plurals.py` builds plural pictures (cars, balloons, apples ...) as three small copies of the singular with thicker outlines.
- Art-map status after batches 5 and aliases: see `pnpm --filter @tinytrails/content art-map` (feelings faces, more animals, helpers, objects, and reused or combined pictures such as family_members). The 148 concept cards still need a proper design.
- A pre-existing `ui/star` is used for "star" (the `nature/star` I drew was removed because slugs must be unique).

## Brain-game puzzles
- Mazes (3x3, 4x4, 5x5, carved from a seed so the same topic always gives the same maze; every maze is solvable, tested), spot-the-difference (changes 2 or 3 of 4 pictures) and "I'm thinking of the ..." riddles are in `components/activities/brain_game/puzzles.tsx`. No curriculum content is invented: pictures come from the topic's items; riddles use the item's name only, not written clues.
- Still falling back to simpler games: Simon says, "what will happen if", planning, sorting by 2 rules (needs sorting rule data, see questions to the user).
- Batch 6 added the four feelings faces, body parts (knee, elbow, wrist, ankle, shoulder, lungs, tongue, skin), plants and space, grains and vegetables, and a few more animals and objects. The body-part pictures are simple and should get a design review.
- Not drawn: numerals and letters (the art rules forbid `<text>`, so they need hand-drawn glyph paths), room scenes, action scenes (jump, run, push ...) and the 148 concept cards.

## Environment sounds and voice recordings
- 14 more sounds (doorbell, phone, clock, tap water, rain, car, car horn, plane, train, bicycle bell, piano, ball, cup, spoon) are synthesised by `make-sounds.py`. Nobody has listened to them yet; replace any that are unclear with a licensed recording of the same file name.
- Animal noises are spoken by the voice ("Mooo!") instead of synthesised. Car, plane, ball, cup and spoon also say the word, because their sounds are not distinctive. See `features/audio/listening.ts`.
- Superseded on 2026-12-17: recordings are no longer bundled from `assets/voice`; see docs/voice-audio.md.

## 2026-12-17: open days, task introductions, phone voice

- Test (preview) builds set `EXPO_PUBLIC_UNLOCK_ALL=true` in `eas.json`, so every chapter is open.
  Production builds do not set it and keep the weekly unlock.
- Each task now has an introduction screen, and the day's first screen lists the whole plan for the
  grown-up. Topic, goal, words and timing come from the curriculum. The "What to do" line is app
  text per component (`taskGuide.ts`); the curriculum's `howItWorks` is not shown because it
  describes things the screens do not do yet (dragging, listening to the child).
- The phone voice now picks an offline voice for the accent and speaks at normal pitch. This is
  still text-to-speech.
- Recorded voice (approved by the user with conditions): Kokoro, run on the developer PC only; audio
  hosted in Supabase Storage, never in the APK; downloaded and cached with `expo-audio`, so no new app
  dependency. Details, hashes and licences in docs/voice-audio.md.

## 2026-12-17: EAS Update

- Added `expo-updates` (asked for by the user, to avoid unnecessary builds). Fingerprint runtime
  version; channels `preview` and `production`. "All days open" now follows the `preview` channel, so
  it survives updates. See docs/updates.md.

## H2 Task 2: Level 1 voice (2026-12-20)
- Encoder: `imageio-ffmpeg` 0.8.2 (hash-pinned wheel, isolated env) chosen over a standalone ffmpeg download or staying on MP3, to meet the `.m4a` AAC requirement with the fewest new moving parts.
- Clip names hash voice, speed and sentence key, so regenerating with unchanged text never renames files and the bucket only gains or loses what changed.
- Month files are fetched through expo-audio, not expo-file-system (not an approved dependency). Cached files live in the OS cache and may be cleared by the system; clips then download again on use. Moving to expo-file-system would give a durable, checkable cache and needs the user's approval.

## H2 Task 3: performance (2026-12-20)
- Reanimated, Worklets and Gesture Handler were already installed but unused. The only animations (`useShake`, `useBounce`, bubble rise, tap-reveal) already use the native driver, so moving them would change nothing measurable and risk test breakage. Left as they are.
- No drag gestures exist yet (tasks use taps). Real dragging arrives in Task 10, and will be built with Gesture Handler + Reanimated so it runs on the UI thread.
- Skia and FlashList were not added: neither is in the stack table, no list is long, and no screen needs Skia-only effects. Revisit for the Task 8 forest scene and Task 11 Memories if they prove slow on a real phone.
- No before/after numbers: no code changed and there is no device available to measure frame rates.

## H2 Task 4: welcome screen (2026-12-20)
- Logo is the fox buddy on a peach disc until a proper logo is drawn. Tagline in `features/onboarding/brand.ts`; three options listed there, default is option 2.

## H2 Task 5: onboarding (2026-12-20)
- Roles shown: Mother, Father, Guardian. Stored as the existing database values `mum`, `dad`, `caregiver`, so no migration. The choice is now required (Next stays disabled until picked).
- Privacy Policy and Terms of Use are drafted in `features/legal/documents.ts` from what the app does, shown in-app with a "needs legal review" banner. Company name, contact, deletion route, liability and purchases are bracketed placeholders for the owner.
- Consent is now a checkbox with links to both pages; `CONSENT_VERSION` raised to `v2-2026-12`, so earlier consents are recorded as the older text.
- All chips share a minimum width of 112 dp with centred text.

## H2 Task 6: kid profiles (2026-12-20)
- The grown-ups screen now has a "Kids" section: one card per child with Edit, Make active and Remove. Up to 6 children. The last remaining child cannot be removed (delete the account instead), so the app never has zero profiles.
- Remove is a real delete; progress, streak and opt-in rows go with it (database `on delete cascade`), and local progress is cleared.
- Switching children now happens only there; the avatar switcher on the home screen is gone.
- The level is set from the birth month and year whenever a child is added or edited. The manual Level 1 / Level 2 chips are removed.

## H2 Task 7: home and bottom bar (2026-12-20)
- Routes stay `/home` (Trail), `/memories`, `/leaderboard`; a shared `BottomBar` sits on each, so existing links keep working. Memories and Leaderboard are placeholders until Tasks 11 and 12.
- "For grown-ups" is a small pill in the top-right corner of all three screens; it opens the parental gate first, as before.
- New SVG tab icons in `packages/art/art/ui` (tab_trail, tab_memories, tab_leaderboard); art validate passes (300 files).

## H2 Tasks 8 to 10: forest trail, day screen, activities (2026-12-20)
- **Content cutover (partial).** The trail, day screen and activity runner now read the new Level 1 data (`@tinytrails/content`: `level1Outline`, `getLevel1Day`, one JSON file per month loaded on demand). Old content and the old `/play/[day]` player are still in the repo but nothing in the main flow links to them. Level 2 is not reachable (the trail is Level 1 only). Old files are not moved to `content/legacy/` yet.
- **Unlock.** `WEEKLY_UNLOCK` in `lib/env.ts`, off by default (set `EXPO_PUBLIC_WEEKLY_UNLOCK=true` to bring back the 7-day rule). Week pills are gone.
- **Forest.** `features/trail/ForestTrail.tsx`: winding path, a month sign, scenery per month (`scenery.ts`, existing nature art only), an animal on every 10th day (36 animals, tap to hop; silent), the buddy standing on the next day and walking there from the day just finished.
- **Day screen.** Buddy in the middle, a card per activity (any order), Start opens the first one not done. Cards use icons; a title caption is shown for grown-ups. The day finishes when every activity is done (stored in `features/level1/progress.ts`), then it is saved through the existing day record (level 1, day = journey day), so streaks and sync keep working. Finishing gives a golden toffee, 3 stars and the streak.
- **Activities.** One engine instead of 25 screens: `derivePlan()` turns each activity's parsed parameters into rounds of pictures, letters, numbers or colours to tap. Right taps drop a toffee in the jar; wrong taps wobble and say "Look again."; after 8 s of quiet the line repeats and a ghost hand points. Parent cards use a hand-over (press and hold), the card for the grown-up, then a hand-back. Everything the child touches is a picture; no text on child controls.
- **What is NOT real yet:** dragging (drag_match, drag_sort, drag_build, jigsaw, sequence), tracing a glyph, painting, memory pairs, peekaboo, stories, songs, instruments, pretend play, fine-motor games and free draw. They run as tap-the-pictures or watch-and-tap-the-tick versions. When the text does not say which answer is right (most "choice" cards) any tap is accepted. Counts over all 2,866 activities: 1,799 tap rounds, 109 counting, 70 say-it-aloud, 720 parent cards, 168 watch-only.
- Names and unrecorded lines (for example "Look again.", number words, item names) fall back to the phone voice until the next voice run adds them to `lines.json`.

## H2 Tasks 11 to 13: Memories, Leaderboard, grown-ups clean-up (2026-12-20)
- **Memories:** treehouse picture with the toffee jar total, the 12 month toys (a toy shows in colour once day 30, 60 ... 360 is finished, otherwise as a silhouette with "Day N"), and 12 trophies from day, streak, toffee and golden-toffee counts (`features/memories/trophies.ts`). Toy pictures use existing art where a matching drawing exists, otherwise a labelled placeholder (no auto-rickshaw or teddy bear drawing yet).
- **Leaderboard:** the app reads the existing `explorers_view` and writes `explorer_optin` directly through Supabase, so it no longer needs the API server. Only nickname, buddy, day count and streak leave a family's account, and only after a parent opts in. Rows are marked "Sample" until real children exist. A migration makes nicknames unique (not applied; see human-intervention 20). A nickname cannot equal the child's own name.
- **Grown-ups:** now Kids, Voice, Daily reminder, Leaderboard on/off, Privacy and terms, Account. Removed: Help improve Tiny Trails, Explorers board, Activity preview (screens and the old explorers API file deleted). Testing tools still appear in test builds.
- **Analytics:** with the opt-in setting removed, analytics stay at their default of OFF and no one can turn them on. Say so if a consent screen elsewhere (for example a first-run prompt) is wanted later.

## Phone-test feedback round 1: 3D trail, activities, voice (2026-12-21)
- **3D trail.** `features/trail3d/`: `expo-gl` + `three` (owner chose real 3D over layered 2.5D). Used `three` directly on an `expo-gl` context instead of `@react-three/fiber`, which would have pulled in more native modules for no gain here. The forest is built from simple shapes in code (pines, round trees, bushes, flowers, rocks, mushrooms, clouds, hills, a sandy wavy path), flat-shaded in the app palette, so there are still no model files or pictures that Claude did not draw. Colours change per month (`MONTH_PALETTES`, autumn tones in months 9 to 11, a snowy month 12). Only about 40 days around the view are built at a time. It draws at about 30 frames a second.
- Day labels ("Day N" with a tick or lock), month signs, the buddy, the month friend and the 10th-day animals are normal React Native views placed over the 3D picture with the same camera maths (`makeProjector`), so tapping needs no 3D hit-testing and the SVG art is reused. The camera moves back on narrow screens so nothing is cut off. If GL fails or the 3D trail throws, home falls back to the flat `ForestTrail`.
- **Month friends.** One animal per month (`MONTH_FRIENDS`). The first time a child reaches a month, the friend runs in and hops beside the buddy ("Look! A new friend is here! Let's walk together!"), remembered per child (`tinytrails-friends-v1`).
- **Parent activities removed** from the app (owner's request): `playable(day)` drops every `type: parent` and `parent_card` activity, about 2 a day (720 in all). The curriculum files are unchanged. Old progress that counted a parent card still counts.
- **Toffees replace stars** on home, at the end of a day and on the leaderboard. Home shows the child's total (one per activity plus the golden toffee per day). Bug fix: the toffee was saved 1.6 s after the activity ended, so leaving in that moment lost it, and replaying a finished activity showed a +1 that was never saved. Now the toffee and the finished day are saved the moment the activity ends.
- **Questions and instructions.** Every activity shows its question at the top with a "how to play" line under it (`howto.ts`, one fixed line per kind of activity), read aloud together, with an ear button and an automatic re-read after 8 s. A right tap is answered out loud (the card's own cheer where the text has one, else short praise) before the next round; a wrong tap gets the card's own hint on the first round, else "Look again.". Tap-to-reveal cards now say the card's own lines after each tap.
- **Activity cards** are full-width rows stacked down the day screen: number, picture, title, toffee.
- **Mute button** on home, the day screen and every activity; it silences voice and sound effects and is remembered.
- **Voice: af_heart only.** The phone's text-to-speech is no longer used anywhere. A sentence without a recording is skipped (logged in development). The child's name is left out of speech. Accent choices were removed from onboarding and grown-ups (speed stays). Sound effects (chime, pop) are kept. `apps/mobile/scripts/voice-lines.ts` now builds the line list by running the app's own activity logic, so every question, instruction, cheer and hint is on it: 1,555 lines, 220 of them new, recorded on 2026-12-21.
- **Crash hardening.** The month voice download now uses one audio player at a time, waits while a line plays, stops when the screen closes, and releases players outside their native callbacks (several players at once, released inside callbacks, was the most likely cause of the random crashes). Each activity and the 3D trail sit inside an error boundary. Test builds (dev menu on) always send Crashlytics reports, which needs `GOOGLE_SERVICES_JSON` in EAS (human-intervention 26).

## Launch crash after the 3D build (2026-12-21)
- The first 3D build closed on launch on the owner's phone. No crash log was available (Firebase was not in that build). Most likely cause: home is the first screen, so the 3D trail started at once, and any failure in the GL draw loop (outside React, so no error boundary catches it) or in expo-gl's native start-up crashed every launch. `expo-gl` also loads Reanimated at import time, which the app had never started before.
- Fixes: the 3D code (three, expo-gl, and Reanimated through it) is now `require`d only after a crash-loop guard (`features/trail3d/safety.ts`) allows it. The guard saves a "starting" mark before 3D starts and clears it after about 3 s of drawing; if the app dies in between, the next launch uses the flat trail. The draw loop catches its own errors and switches to the flat trail. Testing tools has "Try the 3D trail again".
- `npx expo install --fix` aligned the versions Expo Doctor flagged (react-native-worklets 0.13.0 to 0.13.3, expo, expo-router, expo-notifications, @expo/ui, jest-expo); expo-doctor now passes 18/18.
- Camera moved closer on tall phones (the trail looked small).
- This build is the first with Firebase (GOOGLE_SERVICES_JSON in EAS), so a crash is reported to Crashlytics.

## Phone-test feedback round 2: 3D not seen, voice repeats, activity logic (2026-12-21)
**RCA: why the 3D trail was not seen.** The phone has most likely never drawn it. The first 3D build crashed at launch, and the guard added after it was too strict:
- **One-way switch.** Any failure turned 3D off for good: the app closing or going to the background in the first ~3 s (the "starting" mark was only cleared after 180 frames), any caught GL error, or any render error in the labels. Nothing ever retried.
- **No record of why.** So the cause could not be told from the phone.
- **Fix** (`features/trail3d/safety.ts`, storage key bumped to `-v2`, so phones left flat by v1 try once more):
  - 3D counts as working after 30 drawn frames (about 1 s).
  - Closing the trail normally or going to the background clears the start mark (not a crash).
  - A crash during start skips 3D for that launch only; 3D turns off after two crashes in a row.
  - Every reason is saved and shown in Grown-ups > Testing tools > 3D trail ("Status: ...") next to "Try the 3D trail again".
  - Crashlytics still gets the error. If 3D stays off, that status line is the first thing to read.

**RCA: stutter and load during activities.**
- **GL loop kept running behind the activities.** Home stays mounted under the day and activity screens, so the 3D loop kept drawing at 30 fps the whole time a child played. It now sleeps while home is not focused (`useIsFocused`) or the app is in the background, and wakes on return.
- **Labels re-rendered every touch event.** Dragging the trail updated state on every touch event, and every label got a new object and a new function each time, so `memo` never skipped. Now:
  - drag updates are limited to one per frame;
  - labels get only numbers (positions rounded to whole pixels, sizes in 5% steps);
  - one shared tap handler is used;
  - pill contents and animals are memoised separately, so a drag only moves views.
- **No backend move.** The load is all on-device rendering and audio. The content is static JSON bundled with the app, and voice clips are cached files. Moving logic to the server would add network waits without removing any of that work, so the architecture stays.

**Voice.**
- **Queue.** A line never restarts while it plays (taps in a row no longer restart it midway). A different line waits, at most two wait, and a line already waiting is not added again.
- **No idle loop.** The 8 s idle re-read now happens once per pause, not every 8 s.
- **Single question read.** The question is read once when Play is pressed (the ear button reads it again, cutting off whatever is playing).
- **Letter names.** A tapped letter or number says its name ("B") unless the next line already says it.

**Letter sounds.**
- The cards write sounds as "d-d" (and "a-a-apple"), which the voice read as the letter name twice ("This is D! D says D-D").
- `fixLine()` turns them into "/d/", which the generator speaks as the sound itself; on screen it reads as the usual phonics notation.
- The cards' cheers and hints go through the same fix.
- A test checks that no "x-x" is left and that every "/…/" is one letter.

**Activities rebuilt** (`derive.ts`, `Games.tsx`). Every activity is checked against its own data; a question with a right answer accepts only that answer. New screens:
- Sort (tap a picture, then its basket).
- Paint: a grey picture; the chosen pot paints it, and the real colour wins. Day 20 #4 "tap the yellow pot then the picture" now has its banana.
- Feed (count food to an animal; it is full at the target).
- Position (in, out, on, under, next to, behind, left, right: tap the glowing spot).
- Cups (the ball hides and the cups swap slowly).
- Memory pairs, a jigsaw from real art cut into pieces, and move-and-freeze timers.
- Clap along, and finger drawing or tracing (a faint big letter underneath).
- Tap rounds now support a picture shown above the choices (what's missing, shadows, big/small letter), labels, and instrument sounds. Counting ends with "How many? Tap the number!".

"Any tap is right" is left only where every answer is right:
- tap-to-hear cards (one picture),
- kind choices (manners, pretend play),
- "pop all the balloons".

**Guides.** Every activity opens with a "How to play" card: the question, 2 to 4 numbered steps and a big Play button.

**Fixes found by the review.**
- "grey" was not a known colour ("grey grey ball").
- A bare colour word ("yellow") showed a placeholder instead of a colour disc.
- "/ks/" was not a sound the generator knows (now "/x/").

**Art still missing.** These show a labelled placeholder (never an emoji). Most used: mango, parrot, soap, caterpillar, roti, crow, pillow, comb, ladybird, gloves, sparrow, insect, samosa, aeroplane, queen, zebra, butterfly, grasshopper, saucer, stove, iron, watermelon, pigeon, chair, table, van, idli, dal, potato. Full list: run the review in the art-gap step.

**3D forest look (round 2b).**
- **Path was invisible.** Its triangles faced down, so the GPU culled them and the stops sat on plain grass. The winding is fixed; the sandy path now shows.
- **Sky.** A small gradient picture made in code (deeper at the top, the month's sky at the horizon) instead of one flat colour. The fog still matches the horizon.
- **Movement, all on the GPU.** Tree tops, bushes, grass and flags sway through a small vertex-shader change (`sway()` in `world.ts`), with no per-frame JS work. Clouds drift. Six butterflies flap around the stretch of trail in view: the only instances moved each frame.
- **Detail.** Grass tufts, pebbles along the path edge, a stone rim under every stop and a red flag beside each finished day.
- **Cost.** About 2,000 extra tiny instances and 4 extra draw calls. No new libraries, models or images.
- **Checked** in a browser preview built from the same `world.ts` (esbuild bundle in a scratch folder, not in the repo), across months 1, 10 and 12: no shader errors.

**Missing pictures filled (round 2b).**
- **Result.** Every picture an activity shows now has a drawing. There were about 100 placeholder words.
- **Test.** `artCoverage.test.ts` fails if a placeholder would appear again.
- **New drawings (82)**, in `scripts/draw/batch7.py` and `batch8.py`:
  - animals, food, clothes, household things and vehicles;
  - routines (eating fruit, drinking water, brushing teeth, bath, sleeping, tidying toys, holding hands on the road, rub, rinse);
  - manners (thank you, sorry, asking, bump);
  - six more feelings faces.
- **Aliases** (`WORD_ALIASES` in `derive.ts`) for words that already had a picture under another name: aeroplane, bunny, teddy bear, chair, papa, dadi, "orange (the fruit)" and others. "insect" shows the ladybird (a real insect), "hear"/"see" show the ears/eyes pictures, "story" shows a book, "roof" shows the house.
- **"cricket"** in Level 1 is the insect (`animals/cricket_insect`). Level 2 uses "cricket" for the sport, which will need its own drawing; drop the alias for Level 2.
- **Still open (content, not art).** The manners pairs on days 277/280 are played as "match the same picture". The card's text says they are partners (gift and thank you, bump and sorry, asking and please), but the params list only the three items. Some tap-to-hear lines read "This is a sleeping" / "This is an angry", which is the card text as written.

## Activity review round 3 (2026-12-22)
I checked all 2,145 playable activities with a script (`review3.ts`, scratch). It checks voice coverage, grammar, right answers shown, impossible targets, duplicate options and one-option rounds, and I read two examples of every kind by eye.

**Fixed in `derive.ts`** (grammar helpers `isPlural`, `pluralOf`, `singularOf`, `thisIs`):
- **"This is a/an X" lines**, including the curriculum's own voice text, now read naturally:
  - "These are ears", "This face is angry", "Look! Tidying toys", "This is an apple".
- **Counting:**
  - "How many horses?" and "Yes! 1 horse!" (it was "How many horse?" and "1 ducks").
  - Cards that count feelings or actions (the generator's "Count the happys", "Count the sleepings") are said as "happy faces" and "pictures"; curd is "bowls of curd".
- **Painting:**
  - "What colour is an apple?" (it was "a apple").
  - "What lovely feet!" and "Let's colour the excited face!".
  - "orange (the fruit)" is said as "orange".
- **Same-picture:** "Where are the other eyes?"
- **Big/small:** "teddies" is shown as one teddy at two sizes (the plural picture showed a group).
- **Animal sounds:** the first round now says the sound ("Moo! Who says moo?"). Before, it asked only "Who makes this sound?", with no clue.
- **New voice clips.** 86 clips were recorded for the changed lines (`out/h2/upload-4`). Every spoken line has a clip.

**Not changed (content decisions for the owner):**
- **"Match the partners" (13 cards).** Each card names one partner only (cow and calf, socks and shoes, gift and thank you). The other two partners are not in the curriculum, so the game stays "find the same picture".
- **Manners card (day 22 and its replays).** It offers one answer ("Thank you"), so it is a tap-to-hear, not a choice.
- **Repeated letter rounds.** "Where is A?" is asked 3 times with the same two letters, as the card says (positions shuffle).

## Trail clean-up and 3D buddy (2026-12-22)
The owner's feedback after seeing the 3D trail on a phone:
- **One mascot.** Only the child's buddy is on the trail. The month friend that walked beside it, the surprise animal at each stop and the "new friend" greeting are gone from the 3D trail. The flat (fallback) trail is unchanged.
- **3D buddy** (`trail3d/mascot.ts`). All eight buddies are built in code from simple rounded shapes, in the colours of their pictures (no model files). The buddy stands on the back half of the next day's stone, so the number in front stays readable. It breathes, sways and waves while waiting, and hops along the path after a finished day. If the buddy cannot be built, the trail still shows without it.
- **No chips.** The "Day N" pills and the "Month N" signs are gone. Each stone shows only its number in extra-bold, squashed to lie flat on the stone. Far stones too small to read show no number, and no number is drawn under the header. The colours are dark green on done, white on next, ink on open and grey on locked. Screen readers still hear "Day N, done/locked".
- **Less clutter by the path.** Fewer bushes, flowers and rocks right beside the path (45% of path cells instead of 75%), set a little further out.
- **Header.** One slim bar at the top: the sound button, then "Hi, name!" with small streak and toffee chips. It stays fixed over both the 3D and the flat trail.
- **Grown-ups** moved from the top-right corner to a fourth tab in the bottom menu (Trail, Memories, Leaderboard, Grown-ups). It opens the parental gate as before. `GrownUpsButton` was removed.

## Trail speed and month presents (2026-12-22)
The owner reported the 3D trail lagging. There were three causes, all fixed:
- **The whole window was rebuilt at once.** About 47 days of ground, path and trees were rebuilt every 12 stops, which froze the screen for a moment. The forest now loads in **pieces of 4 days**, as the child scrolls:
  - Only the pieces around the view exist: 3 days behind to 16 ahead. Fog hides everything past about 15.
  - At most one new piece is built per frame, nearest first.
  - Pieces left behind are thrown away.
  - Each piece writes its trees into its own slot of shared instanced meshes, so the number of draw calls never grows.
  - Fewer trees are drawn at any time, because the window is about 20 days instead of 47.
- **React re-rendered the screen on every drag frame.** The view position and the buddy's walk now live in a plain object that the GL loop reads. The day numbers are moved by setting native animated values from that loop. React renders only when a stone is passed or progress changes. The loop draws about 60 frames a second while the trail moves and 30 when it is still.
- **The 3D buddy was about 60 separate meshes.** Its shapes are merged into 6 meshes with vertex colours (`trail3d/models.ts`).

**Month presents.** On the last day of each month (day 30, 60, … 360), that month's toy waits beside the stone on a pink gift box, bobbing and turning. It is the same toy as in Memories (`level1Months[].toy`), so no new content was invented:
- Six months are teddies: brown bear, panda, bunny, elephant, lion and polar bear, built from the buddy figures.
- Six are toy vehicles: red car, blue bus, fire engine, green train, yellow auto-rickshaw and gold racing car, built in `trail3d/presents.ts`.

The owner asked for "an animal". The curriculum's toys are half teddies and half vehicles, so I followed Memories. A present is built only when its piece of trail loads, and it disappears once its day is finished (the toy is then in Memories).

- **Scroll direction (owner request).** Dragging down moves forward along the trail (later days come towards the child); dragging up goes back towards day 1. Numbers are hidden on stones whose top is under 14 px across, so far numbers no longer float over the trees.

- **Bottom menu in the trail style.** Four raised stepping stones on a strip of grass: cream stones with a sandy edge under them, and the open place as the orange "today" stone. A stone sinks when pressed. Plain views only (no GL, no running animations), so it adds nothing to the trail's load.

## Day screen, letter names and lag round 2 (2026-12-22)
**Day screen (the list of a day's activities):**
- The trail's top bar (sound button, name, streak, all toffees) is now at the top. It is a shared component, `nav/TopBar.tsx`.
- The big orange Start button is gone.
- The jar icons on the activity cards are gone; a finished card shows a tick. The cards are a little narrower (88% of the width, centred).
- The buddy's face is in 3D (`trail3d/BuddyFace3D.tsx`): the trail figure, head only, turning gently, drawn about 24 times a second and only while it is on screen. Phones where 3D is turned off get the flat picture.
- One small jar shows **today's** toffees, beside "Day N". The top bar shows the total of all days, and finished toffees add to it. The end-of-day screen shows the day's jar (+N), with the total in the top bar. It used to show the total in the jar.
- In games, the sound button and the jar are smaller (56 instead of 88 and 72).

**Letters by name, not by sound (owner request).** The curriculum teaches letters by sound ("This is A! A says 'a-a'. Can you say a-a?"), and the app showed this as "/a/". Every sound form is now rewritten to the letter name in `letterNames()` (`derive.ts`), for both the screen and the voice. The curriculum file itself is unchanged.

| Curriculum line | Now shown and said |
| --- | --- |
| "This is A! A says 'a-a'. Can you say a-a?" | "This is A! Repeat after me: A!" |
| "They both say 'a-a'." | "They are both A!" |
| "Listen to its sound: a-a, a-a, a-a!" | "Say it with me: A, A, A!" |
| "Which one starts with b-b?" | "Which one starts with B?" |
| "b-b, ball" | "B for ball" |

A test checks that no spoken Level 1 line still has a sound spelling. 75 new voice clips are in `tools/voice/out/h2/upload-5`.

**Lag, round 2:**
- **Pictures** are parsed once per app run (`packages/art` `Illustration`), instead of from text every time one appears on screen. That parse took a few milliseconds each, and screens show many pictures at once.
- **Voice downloads** run only while the day screen is open, never during a game. Each download opens a native audio player, which made games stutter.
- **Speed meter.** Grown-ups > Testing tools shows the 3D trail's frames per second and its work per frame, so lag can be measured on the phone.
- **Inside an activity:** the top bar replaces the sound button and jar. The big Play button is gone: the whole "How to play" card starts the game, with a small "Tap to play" label. The card is narrower (88%).

**Lag root cause analysis (2026-12-22).** The speed meter on the emulator read: 29 frames a second, 7.2 ms of JavaScript work per frame, 6 slow frames, slowest 1.7 s (when the trail opens).
1. **Structural cause.** expo-gl and three.js draw the trail on the JavaScript thread, the same thread that handles taps, React and voice callbacks. On the laptop emulator a frame costs about 7 ms. A phone CPU is often 2 to 4 times slower, so about 15 to 30 ms per frame, which is more than a 60 Hz frame (16.7 ms). Frames are then missed and taps wait.
2. **One-time hitches.** Opening the trail compiles the 3D shaders and builds the nearby forest at once (the 1.7 s frame). The first present or piece of forest also costs a slow frame.
3. **Fixed earlier.** Pictures parsed from text every time they appeared; voice downloads opening audio players during games; rebuilding the whole forest at once; React re-rendering on every drag frame; a buddy drawn as about 60 meshes.

Next steps, pending the phone's speed reading:
- Automatic quality: if frames take more than about 12 ms, draw at 30 frames a second while moving and plant fewer trees and tufts.
- Warm the shaders up behind a short fade when the trail opens.
- If the phone is still slow, move drawing off the JavaScript thread. That needs a different 3D library and a new APK.

**Trail lag fixes (2026-12-22).** Emulator measurements, before and after: work per frame went from 7.2 ms to 3.7 ms, the slowest frame while scrolling from 1718 ms to 37 ms, and the longest pause when the trail opens from about 1.7 s to about 250 ms (now hidden behind a fade).
- **Fewer draw calls.** The ground and path of every loaded piece are now one shared mesh with a slot per piece. That is 1 draw call instead of 14.
- **Fewer shaders.** The swaying materials share one shader, with the sway amount passed as a value instead of being built into each shader.
- **Smaller uploads.** expo-gl's `bufferSubData` ignores the source-offset arguments three.js passes, so partial uploads would send the wrong bytes. Trail3D wraps it to pass a subarray view, which expo-gl handles correctly. If the wrap fails, uploads fall back to whole buffers.
- **Opening.** Only the nearest piece is built at first. The buddy gets its own frame. The scene is then shown one part per frame behind a sky-coloured cover, so each frame waits for at most one shader compile. Shader error logs are not read, because reading them makes the JS thread wait for the graphics thread.
- **Frame pacing.** The trail draws every frame while moving and at 20 frames a second while still. The numbers move only when the view moves.
- **Light mode.** If the average drawing time goes over 12 ms, the trail draws every other frame while moving and at 15 frames a second while still. It also hides butterflies and grass tufts and brings the fog closer. Light mode stays on for the session.
- **Faster forest loading.** Colours are parsed once and cached, which makes each piece load about 2.5 times faster.
- Grown-ups > Testing tools now shows the opening time broken down by step, and the quality mode.
- Not done: drawing the trail off the JavaScript thread. That would need three.js running in a worklet runtime, which is experimental, plus a new APK. Revisit it only if a real phone still shows more than 12 ms of work per frame in light mode.

**Blue play button on the trail (2026-12-22).** A raised round blue button with a "Day N" tag sits in the bottom-right corner of the trail. One tap opens the next day to play (the same day the buddy stands on). The bunny "back to today" button was removed at the user's request (the play button already takes the child to today), and the play button shows on both the 3D and flat trails. The icon is a new SVG, `art/ui/play_blue.svg`, which uses the palette blue (#5BC0EB, shaded #3A9BC9).

**Memories clean-up (2026-12-22).** The card at the top of Memories (the big Memories sign and the toffee jar) was removed at the user's request. The toffee total already shows in the top bar on the trail and day screens. The month-3 toy, the panda teddy, now has a drawing, `art/home/panda_teddy.svg`, in the same shape as the brown teddy but with panda colours and a green bow. Before it is won, it shows the same teddy outline as day 30. A test now checks that every month toy has a drawing.

**Leaderboard tidy-up and backend (2026-12-23).**
- **Layout.** The podium logo is centred with a "Leaderboard" title under it. Rows are smaller (56 dp instead of 88 dp, 40 dp buddies). The toffee and number now sit in a fixed-width column, so they line up down the list. Rows are not tappable, so the 88 dp tap-target rule does not apply.
- **Backend.** The board now goes through the FastAPI `explorers` router when the build has `EXPO_PUBLIC_API_BASE_URL`: `GET /v1/explorers`, plus a new `GET /v1/profiles/{id}/explorer` for the child's own nickname, and the existing `PUT` and `DELETE`. Without an API address, or if the server can't be reached, the app reads and writes Supabase directly, as before. Both paths use the same view and table. The API is not deployed yet (human-intervention 17), so today's builds use Supabase directly.
- A nickname another family already uses gives a clear "already taken" message on both paths: HTTP 409 from the API, Postgres 23505 from Supabase. This only happens once the unique-nickname migration is applied (human-intervention 20).
- The API's sample entries now match the app's. The app shows its own samples on both paths, so the board looks the same either way.

**Stories and Rhymes, step 1: content file (2026-12-24).** `docs/TINY_TRAILS_STORIES_AND_RHYMES.md` is converted by `pnpm --filter @tinytrails/content story-library` into `packages/content/stories/library.json` (39 items: 15 traditional rhymes, 8 new rhymes, 10 retold fables, 6 new stories). The zod schema and checks are in `src/storyLibrary.ts`, and `pnpm validate` now checks this file too. Choices the document did not settle:
- **Lines and scenes.** Each line belongs to exactly one scene, in order. Where the document lists scenes as a paragraph rather than one per line, I split the lines across the scenes and wrote short scene notes. A scene with no words (Baa Baa scene 4, Mary's lamb scene 4) holds for 3 seconds.
- **Repeated verses written out in full.** Old MacDonald is written out as 4 verses (cow, duck, sheep, dog), 20 lines; the first verse matches the document word for word. Five Little Fireflies counts down from five to one, then the 2 closing lines, 12 lines.
- **Stories.** One spoken line per scene: the quoted text. The note after it becomes the picture description. Target length: 100 s for retold fables, 90 s for new stories. Stories have no "do it together" actions (`actions: null`), because the document gives none.
- **Questions.** Two questions had only one sensible answer, so I gave them two choices: Jack and Jill and Hickory Dickory get up/down, and Hot Cross Buns gets 2/1. The app will shuffle the choices.
- **This Little Piggy.** "A yummy treat" is kept as a setting (`lineOptions`, line 3). The traditional words remain the default.
- A test checks that the words of every traditional rhyme match the document exactly.

**3D toffee and jar (Task 1 of the 3D rewards prompt, 2026-12-24).** That prompt allows a 3D look for rewards, the stories button and game elements. Curriculum pictures stay flat SVG.
- **How it's made.** Everything is pre-rendered, never real-time 3D in the app. `tools/story-videos` (Remotion + three.js, run in the Chrome already installed, no Blender) builds the models. `npm run rewards` writes WebP files into `apps/mobile/assets/rewards`: toffee stills at 1x/2x/3x, a spinning toffee per colour as animated WebP (24 frames), and the glass jar at fill levels 0 to 9 (a day has at most 8 activities plus the golden toffee). In all: 46 files, about 720 KB. The largest single file is the golden spin, about 210 KB, under the 300 KB limit. The app shows these with expo-image and moves them with the native-driver Animated API, so no new app packages were needed.
- **Look.** The user asked me to choose. I took the rounded shape of option B with a gentle gloss and no face, because a face can't be read at toffee size. Colours: strawberry #F2648E, mango #FFCB2E, mint #5CCF9E, gold #FFD23F (metallic). Each earned toffee picks one of the three everyday colours at random. Inside the jar the colours take turns, so the jar looks the same every time.
- **Lottie.** Not used. Lottie can only draw flat vector shapes, so it can't show rendered 3D. Animated WebP plays the 3D renders, and expo-image is already in the app.
- **Earning.** The toffee pops out of the middle of the game area. The games don't report where the last right answer was; Task 4 will pass that in. It spins, flies in an arc to the jar in the top bar, and lands with a new "plink" sound. The jar wobbles and its count goes up only when the toffee lands. A replayed activity earns nothing, so it shows no flight and no toffee line. Inside a game, the jar replaces the all-time toffee total in the top bar; the total still shows on the trail and day screens.
- **Golden toffee.** It pops up big, spins with a new "golden" sparkle sound, then flies into the day's jar with a trail of stars. "Hooray! You finished today!" then appears where it was.
- **Sounds.** Both sounds are synthesised by `scripts/make-sounds.py`, so there is nothing to license.
- **Licences.** Remotion is free for individuals and companies of up to 3 people; a larger company needs a company licence. three.js is MIT, sharp is Apache-2.0, and react-three-fiber is MIT. None of them ship in the app.
- **Testing.** Test builds have Grown-ups > Testing tools > Rewards preview, which plays every reward on demand.

**Gifts every 10 days and the Memories room (Task 2 of the 3D rewards prompt, 2026-12-25).**
- **Models.** The 36 gifts, the gift box and the trophies are built in code with three.js, in a new workspace package, `packages/models`, with no dependencies (three.js is passed in). The render tool and the app's live 3D viewer share the same models. Quality `render` uses glossy physical materials; `realtime` uses standard materials with fewer segments, under 40k triangles per gift (a test checks this).
- **Pictures.** `tools/story-videos` → `npm run gifts` renders into `apps/mobile/assets/gifts`, about 3.6 MB in all:
  - each gift as a shelf still, a soft glowing outline (for gifts still to win) and a turning animated WebP (about 50 KB each);
  - the box (plain, or golden on every 30th day) with the ribbon tight, loosening, then off;
  - the lid lifting off (12 frames), and the box standing open;
  - six trophies, each won and still-to-win;
  - the treehouse room's top (round window and bunting) and a shelf plank. The plank wall behind them is plain coloured stripes drawn by the app. A repeating wall picture, and then one wall picture per shelf row, both made scrolling stutter on the 2 GB emulator (about 50 ms a frame); vertical planks look the same whether they scroll or not.
  It also writes `src/features/gifts/art.generated.ts`. No file is over 300 KB.
- **Names.** The shelf shows the brief's names ("Wooden blocks"). The buddy says the fuller phrase where the brief's name doesn't read well after "A" ("A set of wooden blocks for you!", "An elephant teddy for you!").
- **When a gift is won.** When journey day 10, 20 … 360 is finished. The gift then waits on the shelf in its box until the child opens it. Finishing a gift day plays the unboxing straight after the golden toffee. A gift won another way (for example, days finished before this update) waits in Memories with "Tap to open".
- **Unboxing.**
  - The box drops in and bounces. Three taps each shake it, loosen the ribbon and fill one of three dots.
  - It opens with paper confetti and a "tada" (the golden box plays the golden sparkle).
  - The gift rises, turning, makes its sound, and the buddy says "Wow! A … for you!". It then flies down onto a little shelf.
  - After 3.5 s without a tap, the box wiggles and the buddy says "Tap the box!".
  - Everything moves on the native thread with pre-rendered pictures. Opened gifts are saved per child on the phone (`tinytrails-gifts-v1`).
- **Memories room.**
  - 12 shelves of 3 gifts on a fixed plank wall, in a list that draws only the rows on screen. A won box opens, and a won gift opens up close, on its own screen: a pop-up window kept the shelf drawing behind it and made the opening stutter. The room top shows "My shelf", "N of 36 gifts" and the total toffees (every toffee plus golden ones).
  - A gift still to win shows its glowing outline and "Day N"; the next one breathes gently.
  - Tapping a won gift plays its motion and sound, then opens the close-up.
- **Close-up (the only live 3D).** three.js on expo-gl, already in the app. Swipe to turn, with a gentle slowing spin; tap to play the motion and sound. It draws about 30 frames a second, which is plenty for a toy turning slowly. The first 30 frames are timed: if they average more than 48 ms (under about 20 frames a second), or 3D fails, it switches to the turning picture with the same tap motion. The model is disposed on close.
- **Trophies.** Six trophies, each a gold cup with an emblem:
  - first day finished;
  - 7 days in a row (longest streak);
  - met every letter: day 94, read from the day outline (the first Z day);
  - counted to 20: day 249, when "Meet the number 20" is first played. A test checks this against the curriculum.
  - Story star and Rhyme star stay "not yet" until the Stories shelf (Stories step 5) defines how they are won.
  The old 12 day/streak/toffee trophies are replaced, at the brief's request.
- **Leaderboard.** Each row shows gifts and trophies under the nickname, and the ranking is still by days. A new migration adds `gifts` and `trophies` to `explorers_view` (not applied yet: human-intervention 29). Until it is applied, the API retries without the new columns and the app shows 0.
- **Sounds and voice.**
  - New synthesised sounds: squeak, squeeze, clack, xylophone, whoosh, siren, toot, trumpet, guitar, rustle and tada. The older sound files are byte-identical.
  - 47 new voice clips are recorded with the same voice (`upload-6`, human-intervention 28).
- **Trail presents.** The 3D trail still shows a present on days 30, 60 … 360 only. Adding one every 10 days would put more objects on the trail, which is the most expensive screen on slow phones.

**Gift polish (2026-12-25).** After reviewing all 36 gifts side by side, nine were rebuilt to look like toys a toddler would want:
- the xylophone became a pull-along xylophone on a red cart, with mallets;
- the shape sorter became a bright cube with coloured holes and chunky pieces;
- the watering can became pink and round, with a smile, flowers and water drops;
- the bubble wand became a bottle with big tinted bubbles;
- the puzzle box became a peg puzzle with knobs;
- the plane became a fat cartoon plane;
- the tea set became a tea-party tray with a cupcake;
- the auto-rickshaw became recognisable: one front wheel and a canopy;
- the gold car became the grand prize: a racing car with a driver, a spoiler and a number 1.
Every teddy got rosy cheeks, the bunny holds a carrot and the polar bear wears a scarf. `node scripts/preview-gifts.mjs <ids>` (tools/story-videos) renders a side-by-side check without touching the app's art.

**Activity header (Task 3, 2026-12-25).** 64 dp:
- a wooden day sign on the left;
- the day's games as stepping stones in the middle (the current one glows and bobs, finished ones carry a gold star);
- today's toffee jar on the right.
The star lands on the current stone when its toffee reaches the jar. The sound button and the "Hi, name" bar are no longer on the game screen; they stay on the day screen and the trail.

**Games feel like games (Task 4, 2026-12-25).** No new packages. Skia is not installed, and adding it would need a new APK. Everything moves with React Native's native-driver animations and pre-drawn pictures.
- **Stage.** Two pre-drawn strips with a plain green between them: the sky with far trees at the top, and bushes, a meadow and a path at the bottom. `tools/story-videos/scripts/render-stage.mjs` draws them as SVG and saves them as WebP. A separate front grass strip sways in a short breeze every 6.5 seconds. A butterfly crosses now and then. One full-screen picture was redrawn on every animated frame, which cost too much on slow phones; the plain green middle is nearly free to draw.
- **Board.** The game sits on a wooden-framed board with a solid cream inside. No clipping, since rounded clipping is slow on older phones. The buddy peeks over its corner.
- **Drawing cost.** Nothing loops forever. The grass moves only in its breezes, the glowing stone pulses three times and then stays lit, and the buddy is still between reactions. On the 2 GB emulator the median frame on an idle game dropped from 61 ms to 42 ms. The app's own drawing takes about 2.4 ms per frame. Most of the rest is the emulator's GL translation (about 29 ms after swap), which a real phone does not have.
- **Hand.** A new pointing hand (`ui/hand_point.svg`) taps twice with a ripple, or for drawing slides along a dotted path. It shows soon after a game starts and again after 5 seconds without a touch, and any touch hides it. In games with several rounds it shows straight away only in the first round: it points at the answer, so later rounds give the child a real try first. It never shows in the cups game, where it would give the ball away; there the right cup glows after two misses. The spoken reminder still comes once after 8 seconds.
- **Feel.**
  - Every tile is a springy 3D button: it squashes the moment it is touched and springs back with a stretch.
  - A right answer sparkles, plays a pop and makes the buddy jump. A finished round adds a chime.
  - A wrong answer wobbles, plays a soft boop, and the buddy tilts its head with a "?". After two misses the right answer glows.
- **Toffees.** The toffee still flies to the jar once per finished game, not once per right answer, so the toffee count keeps its meaning (one per game).
- **Rounds and win.** Dots show the rounds. A finished game shows a 1.5-second burst of confetti and stars while the buddy dances and the toffee flies.
- **What happens next.** After a new win the next game not yet played starts straight away; after a replay, the child goes back to the day. The "back to the day" control is now a round icon button (72 dp, bottom left).

**Stories and Rhymes (Task 5, 2026-12-25).** No new packages and no new APK.
- **Trail buttons.** A 3D cloud carrying an open picture book and a music note sits top left under the top bar. It is pre-rendered with three.js (`tools/story-videos/src/stories/CloudButton.tsx`) and floats on a soft glow: two bobs, then a 5-second rest, because a still screen costs nothing to draw. A small round "Grown-ups" button balances it top right and opens the parental gate. The Grown-ups tab stays in the bottom bar.
- **Picture book instead of video.** The doc suggests MP4s, but `expo-video` would need a new APK and would stop OTA updates reaching the installed app until then. So each item plays as an animated picture book:
  - One 3D picture per scene, rendered in Remotion from the same soft primitives as the gifts (`tools/story-videos/src/stories/`; `node scripts/render-stories.mjs`).
  - The picture drifts and zooms gently while its lines are said. It zooms in on one scene and out on the next, so nothing jumps, and scenes cross-fade.
  - Small touches move on top (twinkles, hearts, sparkles, "z z z", dust).
  - The words light up one by one as a read-along caption.
  - The scene pictures are 864 x 1080 WebP, about 25 KB each; the three samples together are 540 KB. The MP4 path can come later with an APK.
- **Samples.** Twinkle, Twinkle (6 scenes), The Lion and the Little Mouse (7) and The Sugar Secret (5) have pictures now and are bundled, so they play offline. The other 36 items stay hidden until their pictures exist; the shelf says more are on the way.
- **Characters.** "The buddy" in a scene description means the child's own buddy. The app lays it over the picture, bottom left (Twinkle scenes 1 and 6), instead of drawing it in. In The Sugar Secret, Pip is drawn as a honey-coloured bear cub next to Mama Bear, since the scenes show them hugging as family. The lion is worried in the net, never hurt.
- **Voice.** Every line and question of all 39 items is recorded with the same voice (af_heart). The clips sit in their own manifest group (100), which is not downloaded ahead: a story's clips come down the first time it plays. Until the clips are uploaded, or when the sound is off, each line stays up for a calm reading time (0.42 s a word, at least 2.5 s), so the pictures and captions still move on.
- **Rhymes.** They are spoken in rhythm over a soft, original music-box tune: 12 seconds, looped quietly, generated by `scripts/make-sounds.py` as `assets/sounds/lullaby.wav`. Words sung to a tune cannot be made with the voice tool. Rhymes show the "Do it together" action as a line for grown-ups.
- **End question.** Two big answer pictures, rendered transparent, in a different order per item and per replay; the written order always puts the answer first. A wrong tap wobbles and the buddy looks puzzled. After two misses the answer glows. A right tap sparkles, then confetti and a dancing buddy. Then the child can play it again or go back to the shelf.
- **Rewards.** Each item's question gives one toffee, the first time only, so replays cannot pile up toffees. The toffee is kept on the phone and added to the toffee total on the trail and in Memories. Story star and Rhyme star (Memories trophies) are won by hearing one story, and one rhyme, to the end.
- **Analytics.** One anonymous event, `story_finished`, records the kind (rhyme or story) and the item id, never who.

**Learning progress (Task 6, 2026-12-25).** No new packages.
- **Skills map.** `packages/content/scripts/build-skills.ts` (`pnpm --filter @tinytrails/content skills`) reads the curriculum and writes `level1/skills.json`. It holds nine areas, each item with the journey day that first teaches it and the "why it helps" text of that teaching card as its tip, plus a list of which activities practise which items. The areas are Letters 26, Numbers 1 to 20, More and less 1, Colours 11, Shapes 8, Positions 5, Sizes 4, Matching 3 and Theme words 59. "More and less" is one item: the curriculum first teaches it on day 31 and practises it in the counting games; it has no separate items.
- **Learned so far** means the item's teaching day is finished. **Practised well** means the last two tries of any game that practises the item took at most one wrong tap between them. With fewer than two tries an item is neither "well" nor "again". A revision replay counts for the original activity. The tries are kept on the phone only (`tinytrails-practice-v1`, the last 600 games per child: an activity id and a number, nothing else).
- **Wording.** There is no red, no score and no "wrong" or "failed". Items with more taps show under "Practise again" with the teaching card's tip. The summary sentence only lists what has been met.
- **Where.** Grown-ups > Learning progress (behind the gate), and a small "Learning so far" card at the end of each finished day.

**Syllabus preview (Task 7, 2026-12-25).** No new packages.
- **Onboarding.** A new step right after the child's details: "What <name> will learn". It shows the year at a glance (26 letters and their sounds, counting 1 to 20, 11 colours, 8 shapes, 9 size and position words, 59 theme words) and the twelve months to swipe through, then Continue or See the full syllabus. Onboarding now has seven steps.
- **Built from the content, not written.** Each month card has the theme, a picture, three or four headline goals and the month's golden gift. The goals are worked out from `months.json` and `skills.json`: letters (runs shortened, "A to H"), numbers (notes in brackets dropped), then whatever is new that month (colours, shapes, position or size words, theme words, tower height, pairs at a time), at most four. The full syllabus shows each month's plan rows in the curriculum's own words.
- **Pictures.** The one hand-made choice is a picture per theme from the existing art (family, cow, vegetables, parrot, bus, giraffe, butterfly, sweater, clock, happy face, brushing teeth, birthday cake). The golden gift is shown with its 3D picture, because it is the same toy the child wins on day 30, 60 and so on.
- **Grown-ups.** Grown-ups > Syllabus, also linked from Learning progress. The month being played has an orange border and "This month". A month is ticked as finished only when every one of its days is finished.

**Activity validator (polish round 3.2, 2026-12-25).** No new packages.
- **What it checks.** `tools/validate-activities.ts` (`pnpm validate:activities`) builds all 360 Level 1 days with the app's own `derivePlan` and writes `docs/validation-report.md`. The checks live in `apps/mobile/src/features/level1/validate.ts`, so Jest runs them too (`validateActivities.test.ts`), and CI runs both (`.github/workflows/ci.yml`). They cover the right answer being present, counts matching the picture, fair wrong choices, the syllabus, pictures, voice lines, revision cards and story questions. When the H2 month files are on the machine, each month's "What your child learns" list must match `months.json` word for word.
- **Result.** The first report (`docs/validation-report-before.md`) had 346 problems. It now has 0.
- **Day 4 "Count the ducks" root cause.** A counted tile looked up the picture by the plural word ("ducks"), and that illustration shows three ducks, so one tile looked like 3. Counted items (count, feed, number tiles) now look up the single picture first ("duck"). The validator flags any counted word whose only picture is a group.
- **Counts past 10.** Counting games went up to 10 and feeding games to 8, although the curriculum asks for up to 19 (days 161 to 259) and 10 bananas. The caps are now 20 and 10. Counts past 10 show a "ten bar" (ten small pictures, one tap counts ten), followed by big tiles for the rest, as in the curriculum's "ten and some more" layout. This keeps every tap target at least 88 dp.
- **Wrong choices.** A wrong choice the child has not been taught yet (a letter, number or colour) is swapped for one already taught, when there is one. Balloon pops never repeat the same wrong colour. The 16 new voice lines this needed ("Only 10.", "19 stars!" and so on) are recorded and listed in `tools/voice/h2/lines.json`.
- **Small fixes.** "Tidying toys" counts toys (the teddy picture). Buttons got a single-button picture (`art/home/button.svg`).

**Sound switch (polish round 3.1, 2026-12-25).**
- **One switch.** In every activity, the speaker at the top right of the question bar is now the sound switch: a speaker when sound is on, crossed out when it is off. It is also in the story player header and the Level 2 activity frame. It silences the voice, the story music and the effects, and is remembered across activities and days (`tinytrails-mute-v1`). Turning sound off stops the current line and the tune at once; turning it on mid-rhyme brings the tune back.
- **Saying it again.** Tapping the buddy on the game board, or the question words, says the instruction again. In the story question, the words and the buddy do the same. The speak game's listening sign is now a "your turn" speech bubble, not a speaker. The Level 2 frame's hear-it-again button uses the replay arrow.
- The trail no longer has a sound button (polish round 1.2).

**Trail and day screen (polish round 1 and 2, 2026-12-25).** Pre-rendered with the existing Remotion tool (`tools/story-videos/scripts/render-ui.mjs`); no new packages.
- **Play button (1.3).** Two styles were rendered: "gumdrop" (a soft puck with a darker side and a lighter domed top) and "jelly" (a glossy dome in a ring); see `docs/polish/1-play-and-stories-options.png`. Gumdrop is used because it matches the brief most literally (lighter top face, darker side edge). It floats 6 dp on a 1.6 s loop over a soft shadow that shrinks and grows, and squashes into the shadow when pressed. Everything runs on the native driver.
  - It replaces the flat play button on the trail (bottom right, today's day) and the play icons on open stops of the flat trail; only today's stop floats there. The 3D trail keeps its numbered stones, because the buddy stands on today's stone and a button there would cover it.
  - The same button is the day screen's new Start button.
- **Stories entry (1.4).** Two options were rendered, Story Tree and Story Balloon (same picture). The Story Tree is used: a stump with a glowing book, notes and an owl, which fits the forest and reads best at 96 dp. It has a white and ink outline so it never blends into the trees, three golden sparkles every 6 s, and sits top left in front of the trail. The old cloud is gone. The top-right "For grown-ups" button is removed; grown-ups use the bottom tab.
- **Day screen (2.1, 2.2).**
  - The back button and the wooden day sign are on the left, the 3D buddy in the middle, today's toffee jar on the right, all on the forest stage.
  - The buddy is pre-rendered from the trail's own figure, four pictures per buddy (idle, blink, two wave frames, 150 dp; 1.1 MB for all eight). It waves hello, then blinks and bounces gently. It replaces the live 3D face (one less GL view).
  - The cards are 72 dp tall, down from 88: each shows the picture on a raised tile, the name, "With grown-up" for parent activities, the minutes, and a star once done.
  - **The 88 dp rule wins over "30% less height".** The touch area is still 88 dp, using vertical touch slop across the 12 dp gaps.
  - The big 3D Start button opens the first game not done yet ("Start", "Keep going", "Play again"). The top bar with the total is left to the trail.

**Memories (polish round 4, 2026-12-25).** No new packages.
- **Shelves.** Each shelf is a thin board drawn in code: a lighter top face, a front strip that holds the labels, and a soft shadow. This replaces the 44 dp plank picture.
  - A row is now 155 dp, down from 180. There are three items per row, evenly spaced.
  - Every gift and trophy is drawn at 90 dp, about 75% of its slot, on the board line. All are rendered at the same scale.
  - Items still to win show their soft glowing outline, with "Day 40" (or what wins the trophy) on the board.
- **Two labelled sets.** "My gifts" (36, unchanged: each already a distinct 3D toy, including the rattle, bucket and spade, toy piano, dinosaur, star wand and guitar) comes first, then "My trophies". Tapping the trophy counter scrolls to the trophies.
- **Nine trophies, each its own 3D shape** (`packages/models/src/trophies.ts`). Letters and numbers on them are built from rounded bars, like toy blocks.

  | Trophy | Won for |
  | --- | --- |
  | Gold cup | First day finished |
  | Star medal | 7 days in a row |
  | ABC letter blocks | All 26 letters met (day of Z) |
  | "20" trophy | Counted to 20 (day 249) |
  | Rainbow badge | All 11 colours met (the last colour's first day, from the skills map) |
  | Shape crown | All 8 shapes met (same rule) |
  | Story star | 10 stories heard to the end |
  | Rhyme star | 10 rhymes heard to the end |
  | Forest medal | A whole month finished; it says "3 months" once more are done |

  - "10 each" counts every time a story is heard to the end, including repeats. Only three items can be played so far, so ten different ones could not be won yet.
  - The three new buddy lines are recorded (local clips; they need uploading with the others).
- **Header.** The "My shelf" plaque and the toffee count are gone; the trail shows the toffees. There is one centred counter, "3 of 36 gifts" on a red satin ribbon with a gift box, and under it a smaller "1 of 9 trophies".

**Syllabus (polish round 5, 2026-12-25).** No new packages.
- **Exact lists.** Every month card is read from that month's "What your child learns" list (`months.json`, copied from the H2 month file), through `monthItems()`. A test checks every month: the letters equal the days' letters in order, the month's new numbers sit in its range, every listed colour and shape is taught by the end of the month, and the month's new ones are all listed.
- Where the file names a pair twice ("big and small, big and small" in month 4), the card shows it once. Month 4 lists only its three new colours, as the file does; the card keeps the file's words rather than "fixing" them.
- **Month cards.** Each card has a wooden "Month N" sign (the day sign with a label), the theme picture, the letters as small coloured toy tiles, number chips ("1 to 7" once there are more than 5, plus "more and less"), colour dots, the shapes drawn as on the game cards, the size and position words, and a smaller golden-gift row. The cards sit on a sandy path in the swipe row; Continue stays in the fixed footer. The full syllabus card adds the file's own words, row by row.
- **"In 1 year, (name) will meet".** Seven equal tiles, two to a row, with the seventh centred. Each has a small 3D picture reused from the trophies and gifts (ABC blocks, the "20", rainbow, shape crown, shape sorter, stacking rings, a toffee jar), a big number and a label: 26 Letters, 1–20 Counting, 11 Colours, 8 Shapes, 10 Position words, 4 Size pairs, More and less.
  - The same block appears in onboarding and in Learning progress > Syllabus.
  - "Theme words" was dropped from the grid, to match the prompt's list.

**Activities look like the trail (polish round 3.3, 2026-12-25).** No new packages.
- **Letters and numbers are chunky 3D toy blocks** wherever a game shows one (choices, "how many?", big and small letters, matching).
  - The blocks are pre-rendered blanks in five colours (`render-ui.mjs --blocks`, 107 KB for every size). The letter is drawn on the front panel in the app's own Nunito, so it stays sharp at every size; 46 letter pictures would have cost far more to download.
  - A masked render measures where the front face is (`BLOCK_FACE`), so the letter always lands on the panel.
  - Two styles were made: **classic** (coloured block, cream panel, letter in the block's deeper colour) and **candy** (one puffy colour, white letter). Classic was chosen: white on yellow and green is hard to read. Both are in `docs/polish/3-letter-blocks-options.png`.
  - A letter keeps its colour ("A" and "a" share one). The block is the toy, so it has no card behind it.
- **Soft shadows.** Picture cards, counting tiles, the ten bar and the clap button stand on a soft shadow that stays on the ground while the tile squashes. The board has a shadow on the meadow. The shadows are two see-through ellipses: no blur, nothing animated, cheap on slow phones.
- **Kept:** the forest stage (already pre-rendered 3D strips), the pointing hand, sparkles and confetti, the buddy's reactions and the toffee flight.
- **Curriculum pictures stay flat SVG**, as CLAUDE.md requires. 3D is used for game pieces only (blocks, tiles, board).
- **Games fit the board (found on the emulator).** A picture game with a picture to match and three labelled cards was taller than the board on a typical phone (411 × 891 dp): the cards hung off the bottom and the round dots sat over the question. Rounds and counting games now sit in a `FitBox`, which measures the game and shrinks it to fit the board, never below 62% (a 120 dp card still gives an 88 dp touch target). The game is hidden for the one frame before it is measured, so it never jumps.
- The how-to card said "tap the ear to hear it again". The ear is now the sound switch, so it says "tap the words or your buddy".

**Rhymes on a beat (polish round 6, 2026-12-25).** Samples only, no new packages.
- Twinkle, Baa Baa Black Sheep and The Sugar Secret, each in a slower and a livelier version (88/106, 96/115 and 100/120 bpm), plus a music-only track of each. Made by `tools/voice/rhyme_tune.py`; how it works is in `docs/voice-audio.md`.
- **Rhythm data.** Each rhyme has a `bpm` and a `rhythm` ("TWIN-kle TWIN-kle LIT-tle STAR") in `library.json`. The rhythm sits in the library builder, so a rebuild keeps it, and a check makes sure it spells the line's own words. The tune is audio production data, so it lives with the tool (`tools/voice/rhymes/melodies.json`), not in the content.
- **No forced aligner.** Kokoro (ONNX) gives no word timings, and an aligner (Whisper and similar) would be a large new download. Instead, each word is said on its own to learn its length, the whole line is split in those proportions, and each split snaps to the nearest dip between vowels.
- **Honest assessment.** I can't listen to audio, so this is from measurement and from how the method works.
  - The words now land on the beat about 3 times in 4, and the tune and shaker give a real rhythm.
  - The voice still **speaks** on the beat; it doesn't **sing**. Kokoro has no singing mode, and its pitch stays at speaking level, so the glockenspiel carries the tune.
  - Held notes ("star", "wool") are stretched up to 2.4 times and may sound drawn out.
  - Expect a lively chant over a tune: better than flat, but not a sung nursery rhyme.
- **Recommendation: a human singer for the rhymes**, the 15 traditional ones first.
  - Free route: someone with a warm voice records each rhyme on a phone in a quiet room, singing along to the music-only track through earphones. The tool already writes these, with a one-bar count-in, so the recordings line up with the music and the captions.
  - Paid route: a children's singer from a voice marketplace, often about US$20 to $60 a rhyme.
  - AI singing services are not recommended: their terms for commercial use in a children's app are unclear.
- **Stories:** story-only sentences are now read slower (0.82) and warmer (see `docs/voice-audio.md`).

**Trail, day screen and rhymes (polish round 7, 2026-12-25).** No new packages.
- **Play buttons face the child.** The play button was a puck lying on the ground. It is re-rendered upright (`render-ui.mjs --play front`, a 0.22 rad lean so the dome still shows), at 96 × 96 dp. `PLAY_SIZE` comes from the picture, so `Play3D` keeps its shape. Trail button 86 dp (was 104), day screen 92 dp (was 112). The "Start" tag under the day screen's button is gone. Options in `docs/polish/5-front-play-and-buddy-heads.png`.
- **Buddy heads only.** The 3D buddy on the day screen and the trail is the head alone (`createMascot(kind, { headOnly: true })`, 1.45 × larger). The day screen's hello is a wiggle; the waving-arm pictures are gone (48 files).
- **Gifts on the trail.** Every 10th stone has its gift beside it, on the open side (where the 3D month presents stood, which are gone): the toy once its day is finished, its soft outline until then, as on the Memories shelf. It bobs, and tapping it opens that day. The flat trail shows the same gift where the "surprise animal" was.
- **Tap any stone.** A touch that no button takes and that hardly moves (under 8 dp) is a tap: it opens the nearest stone (its whole top and side, at least 30 dp round) or gift. Far-away stones without a number can be tapped too. After a tap the trail stops drawing for 1.5 s, so the day opens sooner, and a second tap in that time is ignored.
- **Trail falling back to the flat one (root cause).** Leaving a day used `router.replace('/home')` inside a stack, which put a new trail screen on top of the old one each time: several live 3D views, each with its own GL context and forest. Memory ran out, a GL error followed, and the guard turned 3D off for good. Now `router.dismissTo('/home')` goes back to the trail that is already open (also after adding a child). Because the trail is now kept, the buddy's walk to the next day starts when the trail is seen again, and the view glides to follow it.
- **Gentler guard.** On a phone where 3D has worked, a caught error falls back to the flat trail for that visit only (after one fresh start); before, it turned 3D off for good. Three interrupted starts in a row turn it off there (two where it never worked). A day opened before 3D had drawn no longer counts as a crash if the app is closed from that day.
- **Day screen.** The back button sits at the top of the left column, the day sign at the bottom.
- **Memories.** The 3D gifts and their outlines are bigger: 126 dp (was 90) in 112 × 150 dp slots, and the outlines are clearer (opacity 0.9).
- **Rhymes: sing-along, no AI.** Free recordings were checked: only 4 of the 15 traditional rhymes have one, each with a catch (US-only licence, old wording, 1890 cylinder clips), and none of the 8 Tiny Trails rhymes (details in `docs/voice-audio.md`). So every rhyme gets music made in code (public-domain tunes, or new ones for our rhymes), with no voice, and each word lights up on its note for a grown-up and child to sing. Rhymes are never read by the recorded (AI) voice now; the stories keep it. The music is bundled for the rhymes that can play (Twinkle and The Sugar Secret, 330 KB each) and made for all 23. A check makes sure each rhythm line has the same words as its line.


**Day screen and end of the day (polish round 8, 2026-12-26).** No new packages.
- **Back button in the bottom-left corner.** It moved from the top of the day screen's left column into the footer, left of the 3D play button (`DayFooter` in `DayView.tsx`). An empty column on the right keeps the play button centred. It is 64 dp, with an 88 dp touch area. It sits where the back button is during a game, so it is in the same place on both screens.
- **End of the day, jar centred.** The "+N" number beside the jar pushed it off-centre, and the jar's own badge already shows the count. The number is gone and the jar sits alone in the middle, 150 dp (was 120).
- **No "a big golden toffee!" line.** That was the curriculum's `dayComplete` text shown under the jar. It is still saved as the day's summary for grown-ups (the progress record), but no longer shown on the child's screen. On month-prize days the same line named the prize; the gift's own unboxing already shows and says it.
- **"Learning so far" is shorter.** One small title and four counts in a row (letters, numbers, colours, shapes), with smaller type. The "Learning progress (grown-ups)" button is gone: it led from a child screen into the grown-ups area. The full page is still under Grown-ups, behind the gate.
- **New app icon: the 3D lion head on the trail.** The flat cartoon lion on cream gave way to the buddy lion's 3D head (the same figure that walks the trail) over a sunny meadow, with the sandy trail and its stepping stones sweeping in from the bottom left. Rendered by `tools/story-videos/scripts/render-icon.mjs`. Three options were compared in circle, squircle and rounded masks, at 192, 96 and 48 px, on dark and light wallpapers (`docs/polish/6-app-icon-options.png`). "trail" keeps the lion clear at 48 px and says what the app is; "sunburst" was bolder but generic.
  - Android uses an adaptive icon with a separate background layer (`backgroundImage`; the sky colour is the fallback). The head stays inside the 66 dp safe circle: the script refuses to write it otherwise.
  - The splash is the 3D head alone, 110 dp (was 76).
  - The monochrome (themed) icon and the notification icon stay the flat lion silhouette (`pnpm --filter @tinytrails/art icons` now writes only that).
  - **Staged until the next APK build.** The icon files that app.json names, and app.json itself, are part of the runtime fingerprint (checked: with the new icon the fingerprint changed; with the old one it is still `492c4b0…`, the installed build's). Switching now would mean every later update misses the installed APK until a rebuild. So the new icon waits in `apps/mobile/assets/icon-next`, which nothing names, and `scripts/apply-next-icon.mjs` switches it in right before the next build. Icons can't change by update anyway, so nothing is lost by waiting.

**Activity upgrade, all 360 days (2026-12-26).** No new packages. Every playable activity (2,146) was dumped next to the game the app builds (`tools/review-activities.ts`); 87 templates cover them all, so each fix below applies to every day that uses it. Findings and status: `docs/activity-upgrade.md`.
- **Voice stops between activities.** Opening or closing an activity clears the voice queue and stops the clip that is playing. The end-of-day cheer is said once the celebration shows, not queued behind the last game.
- **Cup game.** The ball exists only while its cup is lifted, so it never shows through or under a cup. The cups are a new upright "magic cup" (red, with stars) instead of an upside-down mug with its handle and inside showing.
- **Replays ask the real question.** "Quick replay" cards replaced the first question with "Do you remember this one? Let's play it again!" and every later line moved up by one. Now a replay plays its original card's lines, with "Let's play it again!" said first (about 700 activities).
- **What's missing?** The whole set shows first ("Look carefully!", 4 s, answers hidden), then one toy goes and the child picks it.
- **Counting** no longer says "One… two…" in the question when there is one thing.
- **Sorting baskets have picture signs** (a face, a body, fruit, a road sign, a stove…): a 2-year-old cannot read "things on my face". New drawings: `face`, `body`.
- **Coloured things.** A "blue ball" was the striped beach ball on a blue disc. Now the one-colour ball (and car, balloon, cap, umbrella) is painted that colour in code; a "red apple" or "black crow" is drawn as it is, with no disc.
- **3D look.** Every illustration gets a soft round light when drawn (lighter top left, darker bottom right), done on the SVG text at load and cached; files stay flat and pass the style check. Code-drawn shapes get the same light. Chosen over pre-rendered 3D images: no new files per picture, works offline, keeps recolouring and silhouettes. `docs/ART_STYLE.md` updated.
- **Pictures redrawn** after reviewing all 22 gallery sheets: nose, noses, ears, knee, elbow, shoulder, ankle, wrist, tummy, skin (now a child with the part in a yellow ring), banana(s), mango, roti, birthday cake (was three cakes), corn cobs (were carrots), vegetables, elephant, giraffe, camel, goat, ox (looked like a horse), lion(s), dog and puppy, fish and pond, bee and hive (were three of one animal), chair and chairs (were boxes), doctor's bag (were boxes), glasses of water (were mugs), quilt, spoon, wheel(s) (were balls), guitar, asking. New: xylophone, road, train track, sea, toothpaste, please, magic cup. The stand-ins came from `plurals.py`, which is fixed so they cannot come back.
- **Instrument game** shows the drum, bells and xylophone the cards name (it showed a piano: there was no xylophone drawing).
- **Match the partners.** It matched identical pictures while the voice said "Eyes and see!". Now each picture goes with its partner. The curriculum lists the three pictures and names the first partner in its spoken line; the other two partners follow the same idea and were filled in by the app (`packages/content/level1/partners.json`, marked `"source": "app"`). **Needs a content review** (listed in human steps).
- **Manners** offers "Thank you" and "Sorry" cards (it had one card, so any tap was right).
- **Animal calls on tap.** Tapping an animal says its call ("Moo!", "Quack quack!") before the usual reply. Real recordings were looked for: Wikimedia Commons has almost no public-domain or CC0 farm-animal calls, and Freesound (many CC0 calls) needs a logged-in account to download. So the recorded voice says the calls for now; real CC0 recordings can replace them later (human step).
- **Wording.** Shape sorter: "Tap the shape that fits the hole." Shadow match: "Tap the picture that makes the shadow."; "Yes! The cow!" (and "Yes! Happy!" for feelings) instead of "Yes! It is the eyes." Shapes in a scene: "Find the things shaped like a circle! Tap them all." Animal sounds no longer say "Listen!" twice.
- **New voice sentences** (about 85) were made with the same local voice and settings; they play once the upload batch is in storage (until then those sentences are skipped, nothing breaks).

**Activity upgrade, round 2 (2026-12-26).** An emulator walk-through of every game type plus a check of all 771 distinct question and round lines. No new packages.
- **Letter tracing draws its own letters.** The font outline of a letter showed two overlapping shapes and no start. The app now has stroke data for A-Z and a-z (`apps/mobile/src/features/level1/letters.ts`, a 100 x 100 box) and draws a grey track, a dashed centre line and a green start dot. The question says "Start at the top." (true for every letter in this data except e, which says "Start at the green dot."). Done when the child has drawn at least 70% of the letter's length.
- **Cups** drop over the ball before mixing, swap with a hop, and lift when tapped; a wrong cup drops back after a second.
- **Every game except questions, counting and speaking sits in the shared `FitBox`**, with 40 dp kept free at the bottom for the buddy. Those three already size themselves.
- **Colour sort bins are coloured baskets** (the basket drawing painted in code), not flat discs. A plain colour disc is drawn as a 3D circle.
- **Colouring pages** are made from the picture itself in code (`toColouring` in `packages/art`): every fill except the dark ink becomes white, and the chosen paint fills it with the 3D light. Chosen over drawing separate outline files.
- **Pairs cards show one thing** (`one: true`, the singular drawing). The content says "2 pairs of socks, shoes and gloves": one card is one sock, its twin makes the pair. A single `glove` drawing was added.
- **The letter X** is named like the other letters, following the earlier choice of letter names over sounds. The content writes its sound as "ks (as in box)", a note for grown-ups that the voice read out. "X for box! ks (as in box)-box." becomes "X for box! Box ends with X." (box ends with X, it does not start with it).
- **Family members are named** ("This is Mummy!"), feelings and actions in "find the same" are called a face or a picture, and two-part sounds keep their space ("Beep beep!").
- **Clapping hands and "hands"** are one child's two hands, mirrored and in one skin tone. They were two left hands in two tones, which read as two people.
- **New voice sentences** (18 clips) are in upload batch 10 for the grown-up.
- **Colouring pages, refined after the device check.** Light shapes with no outline (shading, shine, cheeks) are left out, because filled white they covered part of the outline. Lines keep their own colour (an apple's stem, a sock's stripes) unless they are in the picture's main colour, which makes them part of the body (an elephant's trunk) so they take the paint. A black answer (the crow) keeps the pale painted picture: a colouring page keeps dark parts, so the crow would arrive already black.
- **Two answer choices sit side by side**, each sized to half the board (96 to 150 dp). At 150 dp they wrapped into a column and the board shrank everything to fit.
