# Tiny Trails: project guide for Claude Code

Tiny Trails is a learning app for children aged 2 to 4. A parent sets it up; the child plays one short chapter a day on a trail map; most chapters include activities the parent and child do together. Level 1 = age 2, Level 2 = age 3. Read this file fully before starting any task.

## Source of truth for content
- `reference/curriculum/spec/age2_level1.json` and `reference/curriculum/spec/age3_level2.json`: every day, topic, revision, activity, component, difficulty, voice line, parent card and content item. **Never invent curriculum content in code; load it from these files** (copied into `packages/content` by the content pipeline).
- `reference/curriculum/BUILD_SPEC.md`: how a day runs, the JSON schema, the 25 screen components and global rules. Follow it.
- `reference/curriculum/spec/assets_manifest.csv`: every visual and audio item the content needs.
- `reference/curriculum/readable/`: human-readable version of the same days (for checking, not for loading).
- `reference/prototype-web/`: an earlier HTML prototype. Use it only as a reference for UX flow (onboarding, trail map with weekly unlock, chapter player, streaks, parent gate). Do **not** copy its emoji visuals or its own content engine.

## Stack (do not swap without asking)
| Layer | Use |
| --- | --- |
| Mobile | React Native + TypeScript (strict), Expo (latest SDK), Expo Router, EAS Build |
| Backend | FastAPI (Python 3.11+), Pydantic v2, deployed on Render |
| Database | Supabase Postgres (migrations in `supabase/migrations`, row-level security on every table) |
| Auth | Supabase Auth: Google, Apple, and email for parents. Children never sign in; they are profiles under a parent account |
| Notifications | Firebase Cloud Messaging for server pushes; local scheduled notifications for the daily reminder |
| File storage | Supabase Storage (illustrations, audio) with a local bundled fallback for the first weeks of content |
| Analytics / crashes | Firebase Analytics + Crashlytics via `@react-native-firebase` (needs an EAS development build, not Expo Go) |

## Repo layout (create it this way)
```
apps/mobile        Expo app
apps/api           FastAPI service
packages/content   typed curriculum loader + validated JSON copied from reference/curriculum/spec
packages/art       SVG illustrations (art/<category>/<slug>.svg) + generated index + preview gallery
supabase/          migrations, seed, storage bucket policies
docs/              ART_STYLE.md, PROMPTS.md, decisions log
reference/         read-only inputs (never edit)
```

## Visual rules (strict)
- **No emoji anywhere in the UI or content.** No pixel art, no raster clip-art, no stock photos.
- Every picture is an **SVG illustration written by Claude Code** following `docs/ART_STYLE.md`, stored in `packages/art`, rendered with `react-native-svg`.
- The curriculum JSON references `img/<slug>.jpg`. The content pipeline must map each of these to `art/<category>/<slug>.svg`. Where an illustration doesn't exist yet, show a neutral placeholder shape with the label, and log the gap. Never show an emoji instead.
- UI icons are also SVG, from the same style.

## Child safety and privacy (strict)
- Collect only: the child's first name or nickname, birth month and year, and an avatar choice. Nothing else about the child.
- No ads, no in-app chat, no links out of the app from child screens, no social sharing from child screens.
- Parent area, settings, purchases and external links sit behind a parental gate (e.g., a simple arithmetic question or press-and-hold).
- The "Explorers" progress board shows only nicknames and progress numbers, never photos or contact. Until real data exists, label sample entries as samples.
- Analytics events contain no child names or free text; use profile ids only. Keep analytics to parent screens and anonymous usage counts, and make sure the setup complies with Apple's Kids Category and Google Play's Families policy before release.
- Photos taken for the "gallery" in parent cards stay on the device unless the parent opts in to backup.

## How a day runs (summary of BUILD_SPEC.md)
Weekly unlock (days 1 to 7 open on day 1, 8 to 14 on day 8, …). Each day: intro voice → for each topic: revision first (about 60 s, from 2 or 3 days back), then the activity component (about 180 s), then any parent card → outro, 3 stars, streak update, parent summary. Age 2: 4 topics a day; age 3: 5 topics. No fail states.

## Coding conventions
- TypeScript strict, no `any`. Shared types for the content schema generated from (or validated by) a zod schema in `packages/content`.
- State: Zustand for local UI state, TanStack Query for server data. Offline-first: a day's content and art must play with no network once downloaded.
- Components: one folder per activity component in `apps/mobile/src/components/activities/<componentId>/`, each with a story/preview screen and a unit test.
- Accessibility: tap targets at least 88 dp for child screens, every instruction spoken, captions shown for parents.
- Backend: FastAPI routers per area (`profiles`, `progress`, `streaks`, `explorers`, `content`, `notifications`), Pydantic models, pytest tests, the Supabase service key only on the server.
- Secrets only in `.env` files (never committed). Provide `.env.example` files.

## Working style
- Work in the phases listed in `docs/PROMPTS.md`. At the start of each phase, write a short plan and wait for approval before large changes.
- After each phase, run lint, type-check and tests, then summarise what was built and what is still missing.
- Keep a running log in `docs/decisions.md` of any choice you made that the spec didn't settle.
- Ask before adding a dependency that isn't in the stack table.

## Commands
- Install: `pnpm install` (repo root)
- Mobile: `cd apps/mobile && npx expo start` · type-check `npx tsc --noEmit` · lint `npx expo lint` · tests `npx jest` · dev build: `eas build --profile development --platform android`
- API: `cd apps/api && .venv/Scripts/python -m uvicorn app.main:app --reload` · tests: `.venv/Scripts/python -m pytest` · lint: `.venv/Scripts/python -m ruff check .`
- Database: review `npx supabase@latest db push --remote="$DATABASE_URL" --dry-run`, then apply with `--yes` after user approval. RLS tests: `cd apps/api && .venv/Scripts/python -m pytest tests/integration` (rolled back, safe)
- Format: `pnpm exec prettier --write .`
- Content: `pnpm --filter @tinytrails/content validate` (stub until Phase 2) · Art: `pnpm --filter @tinytrails/art gallery` (builds the index, writes `packages/art/gallery/index.html` and PNG contact sheets), `... validate` (style rules), `... build` (regenerate `src/generated`). Art map: `pnpm --filter @tinytrails/content art-map`. Dev route: `/dev/gallery` in the app
- Builds (from `apps/mobile`): phone test APK `npx eas-cli@latest build --platform android --profile preview` (internal APK; needs the changes committed first); development client `--profile development`; store bundle `--profile production`. Public `EXPO_PUBLIC_*` values live in the EAS environments (`eas env:list preview`). Firebase turns on only when `GOOGLE_SERVICES_JSON` is set (see `docs/setup-firebase.md`).
- API deploy: `render.yaml` + `apps/api/Dockerfile` (see `docs/deploy-api.md`). `expo lint -- --no-cache` if lint reports stale parse errors. App icons: the 3D lion over the trail is rendered by `node scripts/render-icon.mjs --preview` / `--write trail` (from `tools/story-videos`) into `apps/mobile/assets/icon-next`. Switch to it with `node scripts/apply-next-icon.mjs` (from `apps/mobile`) only right before an APK build: it changes the runtime version. The monochrome icon: `pnpm --filter @tinytrails/art icons`.
- **Do not build an APK when an update will do.** JavaScript-only changes: `node scripts/publish-update.mjs "what changed"` from `apps/mobile` (see `docs/updates.md`). Build only for native changes, with fixes batched.
- Test builds show Grown-ups > Testing tools and Activity preview when `EXPO_PUBLIC_DEV_MENU=true` (never set it for production).

