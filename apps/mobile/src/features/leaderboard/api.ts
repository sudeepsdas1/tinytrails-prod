import { getSupabase } from '@/lib/supabase';

export interface BoardEntry {
  nickname: string;
  buddy: string;
  days_done: number;
  streak: number;
  /** True for the examples shown until enough real families have joined. */
  sample: boolean;
}

export const NICKNAME = /^[A-Za-z0-9 _-]{2,20}$/;

/** A nickname is 2 to 20 letters, numbers, spaces, _ or -, and is not the child's own name. */
export function checkNickname(nickname: string, childName: string): string | null {
  const n = nickname.trim();
  if (!NICKNAME.test(n)) return 'Use 2 to 20 letters, numbers, spaces, _ or -.';
  if (n.toLowerCase() === childName.trim().toLowerCase())
    return 'Please pick a nickname that is not your child’s name.';
  return null;
}

/** Examples, always marked as samples, so the board is never empty and never mistaken for real children. */
export const SAMPLES: BoardEntry[] = [
  { nickname: 'Sunny Fox', buddy: 'fox', days_done: 42, streak: 6, sample: true },
  { nickname: 'Little Panda', buddy: 'panda', days_done: 31, streak: 3, sample: true },
  { nickname: 'Brave Bunny', buddy: 'bunny', days_done: 18, streak: 4, sample: true },
  { nickname: 'Cosy Koala', buddy: 'koala', days_done: 9, streak: 2, sample: true },
  { nickname: 'Tiny Tiger', buddy: 'tiger', days_done: 5, streak: 1, sample: true },
];

/** Real entries first-class; samples fill up to five rows so a new board does not look empty. */
export function mergeBoard(real: BoardEntry[]): BoardEntry[] {
  const sorted = [...real].sort((a, b) => b.days_done - a.days_done || b.streak - a.streak);
  const filler = SAMPLES.filter((s) => !sorted.some((r) => r.nickname === s.nickname)).slice(
    0,
    Math.max(0, 5 - sorted.length),
  );
  return [...sorted, ...filler].sort((a, b) => b.days_done - a.days_done || b.streak - a.streak);
}

/** Nicknames, buddies and counts only: the view has no names, photos or contact details. */
export async function fetchBoard(): Promise<BoardEntry[]> {
  const { data, error } = await getSupabase()
    .from('explorers_view')
    .select('nickname, buddy, days_done, streak')
    .limit(100);
  if (error) throw error;
  return mergeBoard(
    ((data ?? []) as Omit<BoardEntry, 'sample'>[]).map((e) => ({ ...e, sample: false })),
  );
}

export async function getMyNickname(profileId: string): Promise<string | null> {
  const { data, error } = await getSupabase()
    .from('explorer_optin')
    .select('nickname')
    .eq('profile_id', profileId)
    .maybeSingle();
  if (error) throw error;
  return (data as { nickname: string } | null)?.nickname ?? null;
}

export async function joinBoard(profileId: string, nickname: string): Promise<void> {
  const { error } = await getSupabase()
    .from('explorer_optin')
    .upsert({ profile_id: profileId, nickname: nickname.trim() });
  if (error) throw error;
}

export async function leaveBoard(profileId: string): Promise<void> {
  const { error } = await getSupabase().from('explorer_optin').delete().eq('profile_id', profileId);
  if (error) throw error;
}
