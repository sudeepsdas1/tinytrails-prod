# Database schema (Supabase Postgres)

Migrations live in `supabase/migrations` and were applied to project `xrwemduaemqulregygil` (EU West). Apply new ones with `npx supabase@latest db push --remote=<DATABASE_URL> --yes`, after reviewing `--dry-run`. Row-level security (RLS) is on for every table; tests are in `apps/api/tests/integration/test_rls.py` (they roll back, leaving no data).

| Table | Purpose | Who can use it |
| --- | --- | --- |
| `parents` | One row per signed-in parent: display name, role, voice accent and speed, time zone, consent timestamp | Own row: read, update. Insert by sign-up trigger |
| `child_profiles` | Child's first name or nickname, birth month and year, buddy, level (1 = age 2, 2 = age 3), start date, archived flag | Own children: read, insert, update, delete. Max 6 active per parent. `parent_id` cannot be moved |
| `day_progress` | One row per completed day (`profile_id, level, day` is the key, so sync is idempotent), stars | Owner: read, write |
| `topic_results` | Per-topic result, keyed by curriculum topic id (`a2-d001-t1`), with missed items for next week's revision | Owner: read, write |
| `streaks` | Current and longest streak, last active date | Owner: read only. Written by the API with the service key |
| `reminder_settings` | Daily reminder on/off, time, weekday mask | Owner: read, write |
| `push_tokens` | Parent device tokens (never a child identifier) | Owner: read, write |
| `explorer_optin` | Parent opt-in and nickname for the Explorers board | Owner: read, write |
| `explorers_view` | Nickname, buddy, days done, streak for opted-in children only | Signed-in users: read. Runs with the owner's rights by design; shows no first names |
| `account_deletions` | Audit log of deletion requests; holds no personal data | Service key only |

**Triggers:** `updated_at` maintenance; sign-up creates `parents` and `reminder_settings`; a new child creates its `streaks` row and enforces the 6-child limit; `parent_id` is locked.

**Storage:** public read-only buckets `content-art` and `content-audio` (no personal data; writes need the service key). Not used yet; art is bundled in the app for now.

**Grants:** `anon` has no access to anything. `authenticated` has only the operations listed above. `service_role` has select, insert, update, delete (no truncate). New tables get no automatic access, so each migration must grant what it needs.

**Data retention and deletion:** deleting a parent (in the dashboard now, via the API later) cascades to children, progress, tokens and settings. A backup and recovery plan is not set up yet (Supabase paid plans include daily backups; the free plan does not). Decide before launch.

**Region:** the database is in EU West (Ireland). Latency is higher for India, and a launch in several countries needs a human decision on where child data may be stored.
