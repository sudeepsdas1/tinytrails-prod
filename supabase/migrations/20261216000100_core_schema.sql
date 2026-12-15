-- Tiny Trails core schema. Parents sign in; children are profiles under a parent (no child accounts).
-- Row-level security is enabled on every table in 20261216000200_rls.sql.

create type public.parent_role as enum ('mum', 'dad', 'grandparent', 'caregiver', 'other');
create type public.buddy_animal as enum ('lion', 'bunny', 'panda', 'fox', 'owl', 'elephant', 'koala', 'tiger');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- parents
create table public.parents (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  role public.parent_role not null default 'other',
  voice_accent text not null default 'en-US' check (voice_accent in ('en-US', 'en-GB', 'en-AU', 'en-IN', 'en-CA')),
  voice_speed text not null default 'gentle' check (voice_speed in ('gentle', 'normal')),
  timezone text not null default 'UTC' check (char_length(timezone) between 1 and 64),
  consented_at timestamptz,
  consent_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.parents is 'One row per signed-in parent or carer. Created automatically on sign-up.';
comment on column public.parents.consented_at is 'When the parent accepted the privacy promises and gave consent for child profiles.';

-- ---------------------------------------------------------------- child_profiles
create table public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  first_name text not null check (char_length(btrim(first_name)) between 1 and 30),
  birth_month smallint not null check (birth_month between 1 and 12),
  birth_year smallint not null check (birth_year between 2015 and 2100),
  buddy public.buddy_animal not null,
  level smallint not null check (level in (1, 2)),
  start_date date not null default current_date,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.child_profiles is 'Only data allowed by CLAUDE.md: first name or nickname, birth month and year, avatar. Level 1 = age 2, level 2 = age 3.';
create index child_profiles_parent_id_idx on public.child_profiles (parent_id);

-- ---------------------------------------------------------------- progress
create table public.day_progress (
  profile_id uuid not null references public.child_profiles (id) on delete cascade,
  level smallint not null check (level in (1, 2)),
  day smallint not null check (day between 1 and 365),
  completed_at timestamptz not null,
  stars smallint not null default 3 check (stars between 1 and 3),
  client_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (profile_id, level, day)
);
comment on table public.day_progress is 'One row per completed day. The composite key makes sync idempotent.';

create table public.topic_results (
  profile_id uuid not null references public.child_profiles (id) on delete cascade,
  topic_id text not null check (topic_id ~ '^a[23]-d[0-9]{3}-t[1-5]$'),
  revision_done boolean not null default false,
  activity_done boolean not null default false,
  parent_card_status text check (parent_card_status in ('done', 'later')),
  missed_items jsonb not null default '[]'::jsonb check (jsonb_typeof(missed_items) = 'array'),
  client_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (profile_id, topic_id)
);
comment on table public.topic_results is 'Per-topic result. topic_id comes from the curriculum JSON, e.g. a2-d001-t1. missed_items feed next week''s revision pool.';

create table public.streaks (
  profile_id uuid primary key references public.child_profiles (id) on delete cascade,
  current integer not null default 0 check (current >= 0),
  longest integer not null default 0 check (longest >= 0),
  last_active_date date,
  freezes_used integer not null default 0 check (freezes_used >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.streaks is 'Server is the source of truth. Written only by the API (service key); clients can read.';

-- ---------------------------------------------------------------- settings and devices
create table public.reminder_settings (
  parent_id uuid primary key references public.parents (id) on delete cascade,
  enabled boolean not null default true,
  local_time time not null default '18:00',
  days_mask smallint not null default 127 check (days_mask between 0 and 127),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  token text not null unique check (char_length(token) between 20 and 4096),
  platform text not null check (platform in ('android', 'ios')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index push_tokens_parent_id_idx on public.push_tokens (parent_id);
comment on table public.push_tokens is 'Parent device tokens only. Never linked to a child.';

-- ---------------------------------------------------------------- explorers board
create table public.explorer_optin (
  profile_id uuid primary key references public.child_profiles (id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9 _-]{2,20}$'),
  opted_in_at timestamptz not null default now()
);
comment on table public.explorer_optin is 'A child appears on the Explorers board only after a parent opts in with a nickname.';

create view public.explorers_view as
select
  o.nickname,
  c.buddy,
  coalesce(d.days_done, 0) as days_done,
  coalesce(s.current, 0) as streak
from public.explorer_optin o
join public.child_profiles c on c.id = o.profile_id and c.archived_at is null
left join (
  select profile_id, count(*)::int as days_done from public.day_progress group by profile_id
) d on d.profile_id = o.profile_id
left join public.streaks s on s.profile_id = o.profile_id;
comment on view public.explorers_view is 'Nickname, buddy and counts only. Runs with the view owner''s rights on purpose so it can aggregate across families; access is limited by grants.';

-- ---------------------------------------------------------------- account deletion log
create table public.account_deletions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null,
  requested_at timestamptz not null default now(),
  completed_at timestamptz
);
comment on table public.account_deletions is 'Audit that a deletion was requested and completed. Holds no personal data and no foreign key, so it survives the deletion.';

-- ---------------------------------------------------------------- triggers
create trigger parents_updated_at before update on public.parents for each row execute function public.set_updated_at();
create trigger child_profiles_updated_at before update on public.child_profiles for each row execute function public.set_updated_at();
create trigger day_progress_updated_at before update on public.day_progress for each row execute function public.set_updated_at();
create trigger topic_results_updated_at before update on public.topic_results for each row execute function public.set_updated_at();
create trigger streaks_updated_at before update on public.streaks for each row execute function public.set_updated_at();
create trigger reminder_settings_updated_at before update on public.reminder_settings for each row execute function public.set_updated_at();

-- A parent row (and default reminder settings) appears automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.parents (id) values (new.id);
  insert into public.reminder_settings (parent_id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Every child gets a streak row; a parent can hold at most 6 active children.
create or replace function public.handle_new_child()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.child_profiles where parent_id = new.parent_id and archived_at is null) > 6 then
    raise exception 'A parent can have at most 6 active child profiles' using errcode = 'check_violation';
  end if;
  insert into public.streaks (profile_id) values (new.id);
  return new;
end;
$$;
create trigger child_profiles_after_insert after insert on public.child_profiles for each row execute function public.handle_new_child();

-- Parents may not move a child profile to another parent.
create or replace function public.lock_child_parent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id <> old.parent_id then
    raise exception 'parent_id cannot be changed' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger child_profiles_lock_parent before update on public.child_profiles for each row execute function public.lock_child_parent();
