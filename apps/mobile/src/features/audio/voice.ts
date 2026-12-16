import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AudioPlayer } from 'expo-audio';
import { env } from '@/lib/env';
import { clipKey, sentencesOf, withoutName } from './lines';

/**
 * Recorded voice lines, hosted outside the app (see docs/voice-audio.md). Storage holds
 * `manifest.json` (sentence -> file) and `clips/<content hash>.mp3`. Each clip is downloaded the
 * first time it is needed and kept in the app cache. Anything missing uses the phone voice.
 */
const STORAGE_KEY = 'voice-manifest-v1';
const CLIP_FILE = /^[a-f0-9]{16}\.mp3$/;
const LOAD_TIMEOUT_MS = 2500;

let clips: Record<string, string> = {};
let preparing: Promise<void> | null = null;

export function voiceBaseUrl(): string {
  const fromSupabase = env.supabaseUrl ? `${env.supabaseUrl}/storage/v1/object/public/voice` : '';
  const base = env.voiceBaseUrl || fromSupabase;
  return base.startsWith('https://') ? base.replace(/\/+$/, '') : '';
}

/** Keeps only well-formed entries, so a bad manifest cannot point outside the clips folder. */
export function parseManifest(value: unknown): Record<string, string> | null {
  const list = (value as { format?: unknown; clips?: unknown } | null) ?? {};
  if (list.format !== 1 || typeof list.clips !== 'object' || !list.clips) return null;
  return Object.fromEntries(
    Object.entries(list.clips as Record<string, unknown>).filter(
      (e): e is [string, string] => typeof e[1] === 'string' && CLIP_FILE.test(e[1]),
    ),
  );
}

async function loadManifest(base: string): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved) clips = parseManifest(JSON.parse(saved)) ?? clips;
  } catch {
    // a damaged copy is replaced by the next download
  }
  try {
    const response = await fetch(`${base}/manifest.json`);
    if (!response.ok) return;
    const body: unknown = await response.json();
    const fresh = parseManifest(body);
    if (!fresh) return;
    clips = fresh;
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

/** The clips that say `text`, or null unless every sentence of it has been recorded. */
export function clipUrls(text: string, childName = ''): string[] | null {
  const base = voiceBaseUrl();
  const parts = sentencesOf(withoutName(text, childName));
  if (!base || parts.length === 0) return null;
  if (childName && parts.some((p) => p.includes(childName))) return null;
  const files = parts.map((p) => clips[clipKey(p)]);
  if (files.some((f) => !f)) return null;
  return files.map((f) => `${base}/clips/${f}`);
}

let current: AudioPlayer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let turn = 0;

function release(): void {
  clearTimeout(timer);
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

function playFrom(urls: string[], index: number, rate: number, onFail: () => void): void {
  release();
  const url = urls[index];
  if (!url) return;
  const mine = turn;
  const giveUp = () => {
    if (mine !== turn) return;
    release();
    // Only fall back before anything was heard, so a line is never said twice.
    if (index === 0) onFail();
  };
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
    const player = createAudioPlayer(url, { downloadFirst: true });
    current = player;
    let started = false;
    player.addListener('playbackStatusUpdate', (status) => {
      if (mine !== turn || current !== player) return;
      if (status.isLoaded && !started) {
        started = true;
        clearTimeout(timer);
        if (rate !== 1) player.setPlaybackRate(rate);
        player.play();
      } else if (status.didJustFinish) {
        playFrom(urls, index + 1, rate, onFail);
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
  options: { childName?: string; rate?: number; onFail: () => void },
): boolean {
  stopRecordedLine();
  const urls = clipUrls(text, options.childName);
  if (!urls) return false;
  playFrom(urls, 0, options.rate ?? 1, options.onFail);
  return true;
}
