import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AudioPlayer } from 'expo-audio';
import { env } from '@/lib/env';
import { clipKey, sentencesOf, withoutName } from './lines';

/**
 * Recorded voice lines, hosted outside the app (see docs/voice-audio.md). Storage holds
 * `h2/manifest.json` (sentence -> file and length, plus the sentences each month needs) and
 * `h2/clips/<hash>.m4a`. A month's clips are fetched in one go (`prefetchMonth`); any clip not yet
 * fetched is downloaded when first needed and kept in the app cache. Anything missing uses the
 * phone voice.
 */
const STORAGE_KEY = 'voice-manifest-v2';
const CLIP_FILE = /^[a-f0-9]{16}\.m4a$/;
const LOAD_TIMEOUT_MS = 6000;
const FOLDER = 'h2';

interface Manifest {
  clips: Record<string, string>;
  seconds: Record<string, number>;
  months: Record<string, string[]>;
}
const EMPTY: Manifest = { clips: {}, seconds: {}, months: {} };
let manifest: Manifest = EMPTY;
let preparing: Promise<void> | null = null;

export function voiceBaseUrl(): string {
  const fromSupabase = env.supabaseUrl ? `${env.supabaseUrl}/storage/v1/object/public/voice` : '';
  const base = env.voiceBaseUrl || fromSupabase;
  return base.startsWith('https://') ? `${base.replace(/\/+$/, '')}/${FOLDER}` : '';
}

/** Keeps only well-formed entries, so a bad manifest cannot point outside the clips folder. */
export function parseManifest(value: unknown): Manifest | null {
  const m = (value as { format?: unknown; clips?: unknown; months?: unknown } | null) ?? {};
  if (m.format !== 2 || typeof m.clips !== 'object' || !m.clips) return null;
  const parsed: Manifest = { clips: {}, seconds: {}, months: {} };
  for (const [k, v] of Object.entries(m.clips as Record<string, unknown>)) {
    const e = v as { f?: unknown; d?: unknown } | null;
    if (typeof e?.f === 'string' && CLIP_FILE.test(e.f)) {
      parsed.clips[k] = e.f;
      if (typeof e.d === 'number') parsed.seconds[k] = e.d;
    }
  }
  if (typeof m.months === 'object' && m.months)
    for (const [month, keys] of Object.entries(m.months as Record<string, unknown>))
      if (Array.isArray(keys))
        parsed.months[month] = keys.filter((x): x is string => typeof x === 'string');
  return parsed;
}

async function loadManifest(base: string): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved) manifest = parseManifest(JSON.parse(saved)) ?? manifest;
  } catch {
    // a damaged copy is replaced by the next download
  }
  try {
    const response = await fetch(`${base}/manifest.json`);
    if (!response.ok) return;
    const body: unknown = await response.json();
    const fresh = parseManifest(body);
    if (!fresh) return;
    manifest = fresh;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(body));
  } catch {
    preparing = null; // offline: try again on the next screen
  }
}

/** Fetches the list of recordings once per app start. Safe to call often. */
export function prepareVoice(): Promise<void> {
  const base = voiceBaseUrl();
  if (!base) return Promise.resolve();
  preparing ??= loadManifest(base);
  return preparing;
}

/**
 * The clips that say `text`, sentence by sentence. Sentences with no recording (or that still
 * hold the child's name) are skipped; null when nothing of the line is recorded.
 */
export function clipUrls(text: string, childName = ''): string[] | null {
  const base = voiceBaseUrl();
  const parts = sentencesOf(withoutName(text, childName));
  if (!base || parts.length === 0) return null;
  const files = parts
    .filter((p) => !childName || !p.includes(childName))
    .map((p) => manifest.clips[clipKey(p)])
    .filter((f): f is string => Boolean(f));
  return files.length > 0 ? files.map((f) => `${base}/clips/${f}`) : null;
}

/** How long, in seconds, the recording of `text` lasts; null if any sentence is not recorded. */
export function lineSeconds(text: string): number | null {
  const parts = sentencesOf(text).map((p) => manifest.seconds[clipKey(p)]);
  return parts.length > 0 && parts.every((x) => x !== undefined)
    ? parts.reduce<number>((a, b) => a + (b ?? 0), 0)
    : null;
}

const fetched = new Set<string>();

/**
 * Downloads every clip a month needs, plus the app-wide ones (month 0), a few at a time, so the
 * month then plays offline. Resolves with how many clips could not be fetched.
 */
export async function prefetchMonth(month: number): Promise<number> {
  await prepareVoice();
  const base = voiceBaseUrl();
  if (!base) return 0;
  const files = [
    ...new Set([...(manifest.months['0'] ?? []), ...(manifest.months[String(month)] ?? [])]),
  ]
    .map((k) => manifest.clips[k])
    .filter((f): f is string => Boolean(f) && !fetched.has(f ?? ''));
  let failed = 0;
  const mine = ++prefetchRun;
  // One clip at a time, and never while a line is playing: many audio players at once was a
  // likely cause of crashes on low-memory phones.
  const one = (file: string) =>
    new Promise<void>((resolve) => {
      let settled = false;
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
        const player = createAudioPlayer(`${base}/clips/${file}`, { downloadFirst: true });
        let sub: { remove: () => void } | undefined;
        const done = (ok: boolean) => {
          if (settled) return;
          settled = true;
          clearTimeout(t);
          try {
            sub?.remove();
            player.remove();
          } catch {
            // already released
          }
          if (ok) fetched.add(file);
          else failed += 1;
          resolve();
        };
        const t = setTimeout(() => done(false), 15000);
        sub = player.addListener('playbackStatusUpdate', (st) => {
          // Release outside the native callback.
          if (st.isLoaded) setTimeout(() => done(true), 0);
        });
      } catch {
        if (!settled) failed += 1;
        settled = true;
        resolve();
      }
    });
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (const f of files) {
    if (mine !== prefetchRun) break; // a newer month (or stopPrefetch) took over
    while (current && mine === prefetchRun) await wait(400);
    await one(f);
  }
  return failed;
}

let prefetchRun = 0;
/** Stops a running month download (the screen that asked for it closed). */
export function stopPrefetch(): void {
  prefetchRun += 1;
}

let current: AudioPlayer | null = null;
let currentSub: { remove: () => void } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let turn = 0;

function release(): void {
  clearTimeout(timer);
  try {
    currentSub?.remove();
  } catch {
    // already gone
  }
  currentSub = null;
  try {
    current?.remove();
  } catch {
    // already released
  }
  current = null;
}

export function stopRecordedLine(): void {
  turn += 1;
  release();
}

function playFrom(
  urls: string[],
  index: number,
  rate: number,
  onFail: () => void,
  onEnd: () => void,
): void {
  release();
  const url = urls[index];
  if (!url) {
    onEnd();
    return;
  }
  const mine = turn;
  const giveUp = () => {
    if (mine !== turn) return;
    release();
    // Only fall back before anything was heard, so a line is never said twice.
    if (index === 0) onFail();
    onEnd();
  };
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
    const player = createAudioPlayer(url, { downloadFirst: true });
    current = player;
    let started = false;
    currentSub = player.addListener('playbackStatusUpdate', (status) => {
      if (mine !== turn || current !== player) return;
      if (status.isLoaded && !started) {
        started = true;
        clearTimeout(timer);
        try {
          if (rate !== 1) player.setPlaybackRate(rate);
          player.play();
        } catch {
          giveUp();
        }
      } else if (status.didJustFinish) {
        // Leave the native callback before releasing this player.
        setTimeout(() => {
          if (mine === turn && current === player) playFrom(urls, index + 1, rate, onFail, onEnd);
        }, 0);
      }
    });
    timer = setTimeout(giveUp, LOAD_TIMEOUT_MS);
  } catch {
    giveUp();
  }
}

/**
 * Plays the recording of `text`. Returns false when there is none; calls `onFail` if there is one
 * but it cannot be fetched (first time offline), so the caller can use the phone voice.
 */
export function playRecordedLine(
  text: string,
  options: { childName?: string; rate?: number; onFail: () => void; onEnd?: () => void },
): boolean {
  stopRecordedLine();
  const urls = clipUrls(text, options.childName);
  if (!urls) return false;
  playFrom(urls, 0, options.rate ?? 1, options.onFail, options.onEnd ?? (() => undefined));
  return true;
}
