import { apiFetch } from '@/lib/api';
import { env } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';

/** Another family already uses this nickname (nicknames are unique on the board). */
export class NicknameTaken extends Error {
  constructor() {
    super('That nickname is already taken. Please pick another one.');
    this.name = 'NicknameTaken';
  }
}

/**
 * The board goes through the Tiny Trails API (the `explorers` router) when this build has one,
 * and straight to Supabase otherwise, or when the server cannot be reached. Both read the same
 * `explorers_view` and write the same `explorer_optin` table, under the same rules.
 */
async function viaServer<T>(server: () => Promise<T>, direct: () => Promise<T>): Promise<T> {
  if (!env.apiBaseUrl) return direct();
  try {
    return await server();
  } catch (e) {
    if (e instanceof NicknameTaken) throw e;
    return direct();
  }
}

async function serverJson<T>(path: string, init?: RequestInit): Promise<T | null> {
  const res = await apiFetch(path, init);
  if (res.status === 409) throw new NicknameTaken();
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.status === 204 ? null : ((await res.json()) as T);
}

/** Postgres unique violation: the nickname is used by another child. */
const isTaken = (e: { code?: string } | null) => e?.code === '23505';

export interface BoardEntry {
  nickname: string;
  buddy: string;
  days_done: number;
  streak: number;
  /** Gifts won and trophies earned (absent until the board's migration 20261225000100 is applied). */
  gifts?: number;
  trophies?: number;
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
  { nickname: 'Sunny Fox', buddy: 'fox', days_done: 42, streak: 6, gifts: 4, trophies: 1, sample: true },
  { nickname: 'Little Panda', buddy: 'panda', days_done: 31, streak: 3, gifts: 3, trophies: 1, sample: true },
  { nickname: 'Brave Bunny', buddy: 'bunny', days_done: 18, streak: 4, gifts: 1, trophies: 1, sample: true },
  { nickname: 'Cosy Koala', buddy: 'koala', days_done: 9, streak: 2, gifts: 0, trophies: 1, sample: true },
  { nickname: 'Tiny Tiger', buddy: 'tiger', days_done: 5, streak: 1, gifts: 0, trophies: 1, sample: true },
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
  const real = await viaServer(
    async () => {
      const rows = (await serverJson<BoardEntry[]>('/v1/explorers')) ?? [];
      // The server adds its own samples; the app's are used instead so both paths look the same.
      return rows.filter((e) => !e.sample);
    },
    async () => {
      const { data, error } = await getSupabase()
        .from('explorers_view')
        // every column of the view: gifts and trophies come once its newer migration is applied
        .select('*')
        .limit(100);
      if (error) throw error;
      return ((data ?? []) as Omit<BoardEntry, 'sample'>[]).map((e) => ({ ...e, sample: false }));
    },
  );
  return mergeBoard(real);
}

export async function getMyNickname(profileId: string): Promise<string | null> {
  return viaServer(
    async () =>
      (await serverJson<{ nickname: string | null }>(`/v1/profiles/${profileId}/explorer`))
        ?.nickname ?? null,
    async () => {
      const { data, error } = await getSupabase()
        .from('explorer_optin')
        .select('nickname')
        .eq('profile_id', profileId)
        .maybeSingle();
      if (error) throw error;
      return (data as { nickname: string } | null)?.nickname ?? null;
    },
  );
}

export async function joinBoard(profileId: string, nickname: string): Promise<void> {
  await viaServer(
    async () => {
      await serverJson(`/v1/profiles/${profileId}/explorer`, {
        method: 'PUT',
        body: JSON.stringify({ nickname: nickname.trim() }),
      });
    },
    async () => {
      const { error } = await getSupabase()
        .from('explorer_optin')
        .upsert({ profile_id: profileId, nickname: nickname.trim() });
      if (isTaken(error)) throw new NicknameTaken();
      if (error) throw error;
    },
  );
}

export async function leaveBoard(profileId: string): Promise<void> {
  await viaServer(
    async () => {
      await serverJson(`/v1/profiles/${profileId}/explorer`, { method: 'DELETE' });
    },
    async () => {
      const { error } = await getSupabase()
        .from('explorer_optin')
        .delete()
        .eq('profile_id', profileId);
      if (error) throw error;
    },
  );
}
