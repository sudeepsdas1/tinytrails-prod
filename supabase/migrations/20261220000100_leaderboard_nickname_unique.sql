-- Leaderboard: nicknames are unique (ignoring case), so a name on the board points to one child.
-- Nothing else changes: opt-in rows stay parent-only through the existing RLS policy
-- (optin_all_own), and explorers_view still returns nickname, buddy and counts only.
create unique index explorer_optin_nickname_unique on public.explorer_optin (lower(nickname));
