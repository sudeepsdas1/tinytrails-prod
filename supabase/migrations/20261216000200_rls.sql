-- Row-level security: a parent sees and changes only their own family.
-- (select auth.uid()) is wrapped in a sub-select so Postgres evaluates it once per query.

alter table public.parents enable row level security;
alter table public.child_profiles enable row level security;
alter table public.day_progress enable row level security;
alter table public.topic_results enable row level security;
alter table public.streaks enable row level security;
alter table public.reminder_settings enable row level security;
alter table public.push_tokens enable row level security;
alter table public.explorer_optin enable row level security;
alter table public.account_deletions enable row level security;

-- parents: read and update own row. Insert happens in the sign-up trigger; deletion goes through the API.
create policy parents_select_own on public.parents for select to authenticated using (id = (select auth.uid()));
create policy parents_update_own on public.parents for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- child_profiles
create policy children_select_own on public.child_profiles for select to authenticated using (parent_id = (select auth.uid()));
create policy children_insert_own on public.child_profiles for insert to authenticated with check (parent_id = (select auth.uid()));
create policy children_update_own on public.child_profiles for update to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy children_delete_own on public.child_profiles for delete to authenticated using (parent_id = (select auth.uid()));

-- helper used by the child-owned tables
create or replace function public.owns_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.child_profiles c
    where c.id = p_profile_id and c.parent_id = (select auth.uid())
  );
$$;
revoke all on function public.owns_profile(uuid) from public, anon;
grant execute on function public.owns_profile(uuid) to authenticated;

-- day_progress and topic_results: owner can read and write (offline-first sync)
create policy day_progress_all_own on public.day_progress for all to authenticated
  using (public.owns_profile(profile_id)) with check (public.owns_profile(profile_id));
create policy topic_results_all_own on public.topic_results for all to authenticated
  using (public.owns_profile(profile_id)) with check (public.owns_profile(profile_id));

-- streaks: read only for clients; the API writes with the service key
create policy streaks_select_own on public.streaks for select to authenticated using (public.owns_profile(profile_id));

-- reminder_settings and push_tokens
create policy reminders_all_own on public.reminder_settings for all to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy push_tokens_all_own on public.push_tokens for all to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));

-- explorer_optin: a parent manages opt-in for their own children
create policy optin_all_own on public.explorer_optin for all to authenticated
  using (public.owns_profile(profile_id)) with check (public.owns_profile(profile_id));

-- account_deletions: no policies at all, so only the service key can touch it.

-- Least privilege: anonymous visitors get nothing; signed-in users get only what the policies allow.
revoke all on all tables in schema public from anon;
revoke all on public.explorers_view from anon;
grant select on public.explorers_view to authenticated;
revoke insert, update, delete on public.streaks from authenticated;
revoke all on public.account_deletions from authenticated;

-- Stop new tables from being readable by anon by default.
alter default privileges in schema public revoke all on tables from anon;
