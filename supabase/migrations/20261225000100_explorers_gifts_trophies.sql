-- Leaderboard: also count each explorer's gifts and trophies (3D rewards, Task 2).
-- Still nickname, buddy and counts only. New columns are added at the end, so `create or replace`
-- keeps the view's grants (select for authenticated only) and its owner's rights as before.
--   gifts:    Level 1 gift days finished (one gift every 10th journey day: 10, 20 ... 360)
--   trophies: first day finished + a 7-day streak + every letter met (day 94) + counted to 20 (day 249).
--             The Story and Rhyme stars are counted once the Stories shelf records them.
create or replace view public.explorers_view as
select
  o.nickname,
  c.buddy,
  coalesce(d.days_done, 0) as days_done,
  coalesce(s.current, 0) as streak,
  coalesce(d.gifts, 0) as gifts,
  (
    (coalesce(d.l1_days, 0) >= 1)::int
    + (coalesce(s.longest, 0) >= 7)::int
    + coalesce(d.letters, 0)
    + coalesce(d.count20, 0)
  ) as trophies
from public.explorer_optin o
join public.child_profiles c on c.id = o.profile_id and c.archived_at is null
left join (
  select
    profile_id,
    count(*)::int as days_done,
    count(*) filter (where level = 1)::int as l1_days,
    count(*) filter (where level = 1 and day % 10 = 0)::int as gifts,
    (count(*) filter (where level = 1 and day = 94) > 0)::int as letters,
    (count(*) filter (where level = 1 and day = 249) > 0)::int as count20
  from public.day_progress
  group by profile_id
) d on d.profile_id = o.profile_id
left join public.streaks s on s.profile_id = o.profile_id;
comment on view public.explorers_view is 'Nickname, buddy and counts only (days, streak, gifts, trophies). Runs with the view owner''s rights on purpose so it can aggregate across families; access is limited by grants.';
