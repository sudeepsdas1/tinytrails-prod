-- Explicit, least-privilege table grants. Row-level security (previous migration) decides which rows;
-- these grants decide which operations are possible at all. Supabase no longer grants by default.

revoke all on all tables in schema public from anon, authenticated, service_role;

-- Signed-in parents
grant select, update on public.parents to authenticated;
grant select, insert, update, delete on public.child_profiles to authenticated;
grant select, insert, update, delete on public.day_progress to authenticated;
grant select, insert, update, delete on public.topic_results to authenticated;
grant select on public.streaks to authenticated;                       -- written by the API only
grant select, insert, update, delete on public.reminder_settings to authenticated;
grant select, insert, update, delete on public.push_tokens to authenticated;
grant select, insert, update, delete on public.explorer_optin to authenticated;
grant select on public.explorers_view to authenticated;
-- account_deletions: no grant to authenticated

-- The API's server key (bypasses RLS, but still needs table privileges)
grant select, insert, update, delete on all tables in schema public to service_role;

-- New tables get no automatic access; each migration must grant what it needs.
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
