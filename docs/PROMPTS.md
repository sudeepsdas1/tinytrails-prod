# Prompts to paste into Claude Code, phase by phase

Run one phase per session. Before each phase, type `/clear` so the context is fresh; Claude Code re-reads `CLAUDE.md` on its own. After each phase: review the diff, run the app, commit (`git add -A && git commit -m "Phase N: …"`).

---

## Phase 0 – Understand and plan
```
Read CLAUDE.md, docs/ART_STYLE.md and reference/curriculum/BUILD_SPEC.md. Skim reference/curriculum/spec/age2_level1.json (first 3 days) and reference/prototype-web/src/main.js for the UX flow.
Then write docs/plan.md: the monorepo structure, the data model (Supabase tables), the API endpoints, the list of 25 activity components with which ones are needed for the first 7 days of age 2, and a build order. List open questions for me at the end. Do not write app code yet.
```

## Phase 1 – Monorepo scaffold
```
Create the monorepo exactly as in CLAUDE.md: pnpm workspaces, apps/mobile (Expo, TypeScript strict, Expo Router), apps/api (FastAPI with a /health route and pytest), packages/content, packages/art, supabase/. Add ESLint, Prettier, ruff, .env.example files, and a root README with run commands. Make `npx expo start` show a placeholder home screen and `uvicorn` serve /health. Update the Commands section of CLAUDE.md.
```

## Phase 2 – Content pipeline
```
In packages/content: copy both spec JSON files from reference/curriculum/spec, write a zod schema that matches BUILD_SPEC.md exactly, a validate script that checks every day (4 topics at age 2, 5 at age 3, revision links point to real earlier topics 2 or 3 days back, every component is one of the 25 known ids, every content item has an art mapping), and a typed loader: getLevel(level), getDay(level, day), getTopic(id). Map every img/<slug>.jpg reference to art/<category>/<slug>.svg (decide the category from the item and the topic's skill area) and write the mapping to packages/content/art-map.json. Report missing or odd items.
```

## Phase 3 – Illustration system and first art batch
```
Follow docs/ART_STYLE.md. In packages/art: create the folder structure, an index.ts that exports each SVG as a react-native-svg component by slug, a fallback placeholder component, and a gallery screen (also viewable in the Expo app under a dev-only route) that shows every illustration with its label, in normal and silhouette mode.
Then draw the first batch: every image needed for age 2, days 1 to 28 (use art-map.json and the spec to find them), plus the trail map pieces (path tiles, trees, hills, signposts, the 8 buddy animals) and the UI icon set (play, lock, star, flame, speaker, home, parent, check, back). Show me the gallery before continuing.
```
Repeat this prompt for later batches: "Draw the next batch: images for age 2 days 29 to 84" and so on, then age 3. About 670 images in total; batches of 40 to 60 keep quality consistent. Review each batch in the gallery.

## Phase 4 – Supabase: schema, security, auth
```
Write Supabase migrations for: parents (linked to auth.users), child_profiles (first_name, birth_month, birth_year, buddy, level), day_progress (profile, level, day, completed_at, stars), topic_results (profile, topic_id, revision_done, activity_done, parent_card_done), streaks, reminder_settings, push_tokens, explorers_view (nickname + counts only). Row-level security so parents only see their own children. Set up Supabase Auth with Google, Apple and email (magic link). Add a seed script for a test parent with one age 2 and one age 3 child. Document the dashboard steps I must do myself (OAuth client IDs, Apple Services ID, redirect URLs) in docs/setup-auth.md.
```

## Phase 5 – App shell: onboarding, auth, parental gate
```
Build in apps/mobile: parent onboarding (welcome and value message "one playground to learn and grow, together", how it works, child profile with first name, birth month and year, buddy choice from the SVG buddies, parent role, voice accent and speed, daily reminder time, privacy promises), sign-in with Google, Apple, email (Supabase), the parental gate, and child-profile switching. Use the reference prototype for the flow; use only SVG art from packages/art.
```

## Phase 6 – Trail map and day player
```
Build the trail map (winding path, monthly theme sections, weekly unlock exactly as BUILD_SPEC.md: days 1 to 7 open on day 1, 8 to 14 on day 8, locked stops show their opening date), the streak and star header, and the day player that runs a day from packages/content: intro → for each topic: revision first → activity component → parent card if present → outro with 3 stars, streak update and parent summary. Save progress locally first and sync to Supabase. Use a stub component that shows the topic name for any activity component not built yet. Add a dev menu to jump to any day.
```

## Phase 7 – Activity components (in batches)
```
Build these activity components following their behaviour in BUILD_SPEC.md and the params in the spec: <LIST>. Each lives in src/components/activities/<id>/ with a preview screen and a unit test. Use the difficulty block for options, rounds, pieces and so on. Speak every instruction (expo-speech for now, voice lines from the spec with {childName} filled in). No fail states.
```
Suggested batches:
1. `quick_recall`, `tap_reveal`, `choice`, `parent_card`, `story`, `song_player`, `move_timer` (enough to play most of week 1)
2. `audio_choice`, `count_tap`, `flash_count`, `bubble_pop`, `drag_sort`, `drag_match`, `memory_pairs`
3. `peekaboo_cups`, `jigsaw`, `sequence`, `cause_effect`, `pattern`, `trace`, `paint`
4. `instrument`, `instrument_pattern`, `instrument_beats`, `voice_answer`, `fine_motor_game`, `name_builder`, `pretend_scene`, `quiz`, `brain_game`, `free_draw`, `drag_build`

## Phase 8 – FastAPI backend on Render
```
Build apps/api: endpoints for profiles, progress sync (idempotent), streak calculation (server is the source of truth, time-zone aware), explorers board (nicknames and counts only), content version check, and push-token registration. Verify Supabase JWTs. Add pytest tests. Add a render.yaml and a Dockerfile, and document deployment in docs/deploy-api.md. The mobile app should work offline and sync when online.
```

## Phase 9 – Notifications, analytics, crash reporting
```
Add @react-native-firebase (app, messaging, analytics, crashlytics) with an EAS development build. Daily reminder: local scheduled notification at the parent's chosen time. FCM: register tokens with the API; add an API job that can send a "streak at risk" push. Analytics: parent-screen events and anonymous day/topic completion counts only, no names or free text. Document the Firebase console steps in docs/setup-firebase.md and check the setup against Apple's Kids Category and Google Play Families rules; list anything that needs my decision.
```

## Phase 10 – Build and test on a phone
```
Configure eas.json with development, preview (Android APK) and production profiles. Walk me through building the preview APK with EAS, installing it on my Android phone, and testing days 1 to 7 of age 2 and age 3 end to end. Fix any issues found.
```

---

### Tips
- If Claude Code starts inventing content, remind it: "Load it from packages/content; don't write curriculum in code."
- If it uses an emoji or a raster image anywhere, ask it to replace it with an SVG from packages/art.
- Keep `reference/` read-only. If you want to change the curriculum, edit `reference/curriculum/generator/*.py`, re-run `python3 gen.py && python3 detail.py`, then re-run Phase 2's copy and validate step.
