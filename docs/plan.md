# Tiny Trails: technical plan (Phase 0)

Written 2026-12-16 from `CLAUDE.md`, `docs/ART_STYLE.md`, `reference/curriculum/BUILD_SPEC.md`, both spec JSON files, `assets_manifest.csv` and the prototype's `main.js`. No app code is written by this phase. Open questions are at the end; items marked **[blocks X]** stop that work until answered.

## 1. What the content actually contains (measured, not assumed)

| | Age 2 (Level 1) | Age 3 (Level 2) |
| --- | --- | --- |
| Days | 365 (313 lessons, 52 story-and-review) | 365 (same split) |
| Topics per day | 4 | 5 |
| Parent cards | 858 | 1,052 |
| Distinct images used | 352 | 412 |
| Components used (distinct) | 25 | 25 |

- **Assets manifest:** 667 unique images, 667 voice lines, 37 sounds. Image paths are keys (`img/ball.jpg`), not files.
- **Components:** the spec declares **32** (25 are used as activities, plus `parent_card`, `quick_recall` and others). `CLAUDE.md` says 25. See Q1.
- Most-used components, age 2: `parent_card` 679, `choice` 130, `quiz` 104, `story` 76, `song_player` 75, `tap_reveal` 72, `move_timer` 52. A large share of the curriculum is parent-led, which keeps screen time low and engineering simple.
- Spec JSON is 3.8 MB (age 2) and 4.8 MB (age 3). Small enough to bundle in the app.
- Every `revisionFirst` is `quick_recall` except 8 to 10 `song_player` warm-ups on days 1 and 2.

## 2. Monorepo structure

```
apps/mobile            Expo SDK 58, Expo Router, TS strict
  src/app/             routes: (onboarding), (gate), (tabs: trail, parent, explorers), day/[level]/[day], dev
  src/features/        onboarding, auth, profiles, trail, day-player, parent-area, reminders, sync
  src/components/      ui/ (Button, Card, Modal, Text), activities/<componentId>/
  src/lib/             supabase client, api client, storage (SQLite/MMKV), tts, audio, analytics
  src/state/           Zustand stores
apps/api               FastAPI: routers profiles, progress, streaks, explorers, content, notifications
  app/{routers,models,services,deps}, tests/
packages/content       spec JSON copy, zod schema, loader, art-map.json, validate script
packages/art           art/<category>/<slug>.svg, generated index.ts, gallery
supabase/              migrations, seed.sql, storage policies
docs/                  plan.md, decisions.md, setup-*.md, human-intervention.md
```

Local storage: SQLite (`expo-sqlite`) for progress queue and day results, because sync needs ordered, queryable pending writes. Key-value settings in AsyncStorage or MMKV. Both are small additions to the stack table; **ask before adding** (Q10).

## 3. Data model (Supabase Postgres, RLS on every table)

All tables have `created_at`, `updated_at`. `parent_id` always equals `auth.uid()` for ownership checks.

| Table | Columns (key ones) | Notes |
| --- | --- | --- |
| `parents` | `id` (= auth.users.id, PK), `display_name`, `role` (mum, dad, grandparent, caregiver, other), `voice_accent`, `voice_speed`, `timezone`, `consented_at`, `consent_version` | One row per auth user. `consented_at` records the parental consent screen. |
| `child_profiles` | `id`, `parent_id` FK, `first_name`, `birth_month`, `birth_year`, `buddy` (enum of 8 animals), `level` (1 or 2), `start_date`, `archived_at` | Only the fields allowed by `CLAUDE.md`. `level` derived from age at start, editable by parent. |
| `day_progress` | `profile_id`, `level`, `day` (PK together), `completed_at`, `stars`, `client_updated_at` | Idempotent upsert key. |
| `topic_results` | `profile_id`, `level`, `topic_id` (e.g. `a2-d001-t1`) PK together, `revision_done`, `activity_done`, `parent_card_done` (`done` / `later`), `missed_items` jsonb | `missed_items` feeds next week's revision pool. |
| `streaks` | `profile_id` PK, `current`, `longest`, `last_active_date`, `freezes_used` | Server is source of truth, time-zone aware via `parents.timezone`. |
| `reminder_settings` | `parent_id` PK, `enabled`, `local_time`, `days_mask` | Local notification time lives on device too. |
| `push_tokens` | `id`, `parent_id`, `token`, `platform`, `last_seen_at`, unique (`token`) | Parent device only, never a child identifier. |
| `explorers_view` | view: `nickname`, `buddy`, `days_done`, `streak` | Nicknames and counts only. Real rows gated by opt-in (Q7). |
| `explorer_optin` | `profile_id` PK, `nickname`, `opted_in_at` | Needed so no child appears on a board by default. |
| `account_deletions` | `parent_id`, `requested_at`, `completed_at` | Play and App Store require in-app deletion; cascade delete on all child data. |

Indexes: `(profile_id, level, day)`, `(parent_id)` on every owned table, `push_tokens(token)` unique. RLS pattern: `parent_id = auth.uid()` directly, or via `exists (select 1 from child_profiles where id = profile_id and parent_id = auth.uid())`. The API uses the secret key only for jobs that cross users (push sends, explorers aggregation); user calls pass the user's JWT through.

## 4. API (FastAPI; all routes verify the Supabase JWT)

| Router | Endpoints |
| --- | --- |
| `profiles` | `GET /profiles`, `POST /profiles`, `PATCH /profiles/{id}`, `DELETE /profiles/{id}`, `DELETE /account` |
| `progress` | `POST /progress/sync` (batch of day and topic results, idempotent by key), `GET /progress/{profile_id}` |
| `streaks` | `GET /streaks/{profile_id}`; streak is recalculated inside `/progress/sync` |
| `explorers` | `GET /explorers` (opted-in nicknames and counts), `PUT /explorers/optin/{profile_id}` |
| `content` | `GET /content/version` (content hash per level; lets the app know when new JSON or art is available) |
| `notifications` | `POST /notifications/token`, `DELETE /notifications/token`, internal job `POST /internal/streak-at-risk` (secret-protected) |
| meta | `GET /health` (done) |

Rules: the app writes locally first and queues sync; the server never trusts client streak values; rate limiting per user; no child names in logs.

## 5. Activity components

Folder per component under `apps/mobile/src/components/activities/<id>/`, each with preview screen and unit test. Shared runtime: `DayPlayer` state machine, `useVoice` (expo-speech now, recorded mp3 later via the asset key), `useFeedback` (praise/retry lines, confetti), `ParentStrip`.

**Needed for days 1 to 7 of age 2 (14 components):** `song_player`, `quick_recall`, `parent_card`, `tap_reveal`, `count_tap`, `audio_choice`, `choice`, `move_timer`, `peekaboo_cups`, `bubble_pop`, `voice_answer`, `paint`, `story`, `quiz`.

**Added for days 1 to 7 of age 3:** `flash_count`, `brain_game`, `pattern`, `drag_build`, `trace`.

The full 32:

| Group | Components |
| --- | --- |
| Shell and parent | `parent_card`, `quick_recall`, `song_player`, `move_timer`, `story`, `quiz` |
| Tap and choose | `tap_reveal`, `choice`, `audio_choice`, `voice_answer`, `count_tap`, `flash_count`, `bubble_pop`, `peekaboo_cups` |
| Drag and place | `drag_sort`, `drag_match`, `drag_build`, `jigsaw`, `sequence`, `pattern`, `memory_pairs`, `name_builder`, `cause_effect` |
| Draw and trace | `paint`, `free_draw`, `trace` |
| Music | `instrument`, `instrument_pattern`, `instrument_beats` |
| Play | `pretend_scene`, `fine_motor_game`, `brain_game` |

Proposed Phase 7 batches (differs from `PROMPTS.md`, which leaves out components needed for week 1):
1. Everything for week 1, both ages: the 19 listed above.
2. `drag_sort`, `drag_match`, `memory_pairs`, `sequence`, `cause_effect`, `jigsaw`, `instrument`, `instrument_pattern`.
3. `free_draw`, `name_builder`, `instrument_beats`, `pretend_scene`, `fine_motor_game`.

`pretend_scene` has empty `params`, so its content is not defined in the spec (Q6).

## 6. Mobile architecture notes

- **Navigation:** Expo Router. Stack for onboarding and day player, tabs for Trail / Explorers / Parent. Parent tab and any external link sit behind the parental gate (press-and-hold, with arithmetic as the alternative for accessibility).
- **Day player:** a pure state machine over the day JSON (intro, then per topic revision, activity, parent card, then outro) with all progress events emitted to a store. Unit-testable without UI.
- **Weekly unlock:** `opensOnDay` compared with `daysBetween(start_date, today)` as in the prototype (`unlockedThrough = ceil(day / 7) * 7`). Locked stops show their opening date.
- **Offline-first:** content bundled in the app for launch; art bundled as SVG; progress in SQLite then sync queue. Sync is idempotent, safe to retry.
- **Voice:** `expo-speech` with `{childName}` and `{target}` substitution, accent and speed from parent settings. Recorded audio later by key (`voice/<slug>.mp3`), no code change.
- **Design system:** colour/type/spacing tokens from the master brief (orange foundation, Nunito or Fredoka). Child tap targets at least 88 dp. Dark text on orange buttons for contrast.
- **No emoji:** buddies, icons and confetti are SVG or drawn shapes. The prototype's flags and emoji are not reused.

## 7. Build order

| Phase | Output | Depends on |
| --- | --- | --- |
| 1 | Scaffold (done) | none |
| 2 | Content package: zod schema, validator, loader, `art-map.json` | spec files |
| 3 | Art system and first batch: 35 age-2 images for days 1 to 28, trail pieces, 8 buddies, UI icons; gallery | Phase 2 map |
| 4 | Supabase migrations, RLS, auth, seed | project exists (done), Google/Apple setup |
| 5 | Onboarding, sign-in, parent gate, profile switching | 3, 4 |
| 6 | Trail map and day player with stub components | 2, 3 |
| 7 | Activity batches | 6 |
| 8 | API, sync, streaks, explorers | 4 |
| 9 | Notifications, analytics, crash reporting | dev build, Firebase |
| 10 | Preview APK, device testing | everything |

Phase 2 can start immediately. Phase 3 art volume is large: 667 images total, so batches of 40 to 60 with gallery review each.

## 8. Risks

1. **Art volume and quality:** 667 hand-written SVGs must stay visually consistent. Mitigation: shared shape helpers and batch review.
2. **Voice:** 667 voice lines and 37 sounds do not exist. TTS is acceptable for testing, but a speech-first app for 2-year-olds depends on warm recorded voices before launch.
3. **Story text:** 76 + 80 story entries have titles but no panel text (BUILD_SPEC lists this as a known gap).
4. **Kids-category SDK rules:** Firebase Analytics and Crashlytics in a children's app need careful configuration (Q8).
5. **Child data law:** eight launch markets. This plan applies data minimisation and parental consent screens, but is not legal sign-off.
6. **Native auth modules:** Google and Apple sign-in need native libraries and a development build.

## 9. Open questions

**Q1. Component count.** `CLAUDE.md` says 25 components; the spec declares 32 and the build spec lists 32. I plan for 32. Correct?

**Q2. Speech recognition in `voice_answer`.** The spec marks it optional. Using the microphone with children adds permission, privacy and policy cost. Recommend: no recording at launch; the parent taps "they said it" or the app simply praises any attempt after 6 s. OK? **[blocks `voice_answer`]**

**Q3. Sounds.** 37 sound effects and instrument sounds are needed (`sfx/…mp3`). Do you have licensed sources, or should I use freely licensed packs (needs your approval of the licence)? **[blocks `audio_choice`, `instrument*`]**

**Q4. Story scripts.** Who writes the story text (3 panels at age 2, 5 at age 3)? I can draft all of them, but a children's editor should review. **[blocks `story`]**

**Q5. Spec wording vs art rules.** Several `howItWorks` strings say "real photos". Per `CLAUDE.md` everything is SVG, so I will treat those strings as parent-facing text only and not display "photo" wording. Fine? Also the spec says "fall back to emoji"; I will ignore that and show a labelled placeholder shape.

**Q6. `pretend_scene`.** `params` is empty. Which scenes and props exist? I can propose a set of 4 to 6 scenes (shop, party, clinic, kitchen).

**Q7. Explorers board.** A board of children's nicknames and progress is a privacy risk across eight markets. Recommend: sample entries only (clearly labelled) at launch, with real opt-in boards after legal review. The prototype also shows country flags; those would reveal location and use emoji, so I will drop them. OK?

**Q8. Analytics under kids policies.** Apple Kids Category and Play Families restrict third-party analytics. Recommend: Crashlytics on, Analytics with advertising ID and personalisation off and no child identifiers, collected only after the parent consent screen. Needs your decision, and ideally legal review before release.

**Q9. Child age and level.** Level 1 is "2 to 3 years", Level 2 is "3 to 4 years". Which birth date maps to which level at signup, and does a child move to Level 2 automatically after 365 days, or does the parent choose?

**Q10. New dependencies not in the stack table.** I plan to add: `expo-sqlite` (offline sync queue), `expo-speech`, `expo-audio`, `expo-notifications`, `expo-camera` or `expo-image-picker` (gallery photo on parent cards), `react-native-svg`, `@react-native-google-signin/google-signin`, `expo-apple-authentication`, `zustand`, `@tanstack/react-query`, `zod`, `expo-haptics`. Approve all, or tell me which to drop?

**Q11. Missed days.** Weekly unlock is calendar-based. If a child skips a week, do the chapters stay open (my assumption, as in the prototype) and does the streak simply reset?

**Q12. Streak freezes.** The prototype implies gentle streak rules and the spec says families aren't punished ("Later" counts). Should a missed day break the streak, or should there be a free weekly pass?

**Q13. Free content / subscription.** Deferred by you. I will keep a `entitlements` hook out of the schema for now and add it when pricing is decided.

**Q14. Apple.** Do you have an Apple Developer account? Apple sign-in and iOS builds need one. Android is the priority, so this does not block Phases 1 to 8.
