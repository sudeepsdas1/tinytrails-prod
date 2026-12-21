import { isMuted } from '@/features/audio/mute';
import { playRecordedLine, stopRecordedLine } from '@/features/audio/voice';

export type VoiceAccent = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN' | 'en-CA';
export type VoiceSpeed = 'gentle' | 'normal';

/** Kept for the stored setting; every line is now the one recorded voice (af_heart). */
export const ACCENTS: { value: VoiceAccent; label: string }[] = [
  { value: 'en-US', label: 'US' },
  { value: 'en-GB', label: 'UK' },
  { value: 'en-AU', label: 'Australia' },
  { value: 'en-IN', label: 'India' },
  { value: 'en-CA', label: 'Canada' },
];

export interface DeviceVoice {
  identifier: string;
  language: string;
  quality: string;
}

/** The most natural offline phone voice for an accent (no longer used to speak; kept for tests). */
export function pickVoice(voices: readonly DeviceVoice[], accent: VoiceAccent): string | undefined {
  const usable = voices
    .filter((v) => v.language.replace('_', '-').toLowerCase() === accent.toLowerCase())
    .filter((v) => !/-(network|language)$/i.test(v.identifier))
    .sort((a, b) => a.identifier.localeCompare(b.identifier));
  return (usable.find((v) => v.quality === 'Enhanced') ?? usable[0])?.identifier;
}

const missing = new Set<string>();

/** The line being said now, and at most two lines waiting for it to finish (no repeats). */
let speaking: string | null = null;
let waiting: { text: string; speed: VoiceSpeed; childName?: string }[] = [];
const MAX_WAITING = 2;

function playNext(): void {
  const next = waiting.shift();
  if (next) start(next.text, next.speed, next.childName);
}

/** Stops the voice and forgets any waiting line (screen closed, mute). */
export function hush(): void {
  speaking = null;
  waiting = [];
  stopRecordedLine();
}

/** Whether a line is being said right now. */
export const isSpeaking = (): boolean => speaking !== null;

function start(text: string, speed: VoiceSpeed, childName?: string): void {
  const rate = speed === 'normal' ? 1.1 : 1;
  speaking = text;
  const ok = playRecordedLine(text, {
    childName,
    rate,
    onFail: () => undefined,
    onEnd: () => {
      if (speaking !== text) return;
      speaking = null;
      playNext();
    },
  });
  if (!ok) {
    speaking = null;
    if (__DEV__ && !missing.has(text)) {
      missing.add(text);
      console.warn(`[voice] not recorded: ${text}`);
    }
    playNext();
  }
}

/**
 * Says a line in the recorded voice (af_heart). The phone's text-to-speech is never used: a
 * sentence with no recording is skipped. A child's name is left out of speech.
 *
 * Lines never cut each other off: the same line is not restarted while it plays (a child tapping
 * again and again), and a different line waits until the current one has finished. At most two lines wait
 * (the oldest is dropped), and a line already waiting is not added again. `interrupt` is for a new screen or the "say it again" button.
 */
export function speak(
  text: string,
  _accent: VoiceAccent,
  speed: VoiceSpeed,
  childName?: string,
  options: { interrupt?: boolean } = {},
): void {
  if (!text || isMuted()) return;
  if (options.interrupt) {
    hush();
    start(text, speed, childName);
    return;
  }
  if (speaking === text || waiting.some((w) => w.text === text)) return;
  if (speaking) {
    waiting.push({ text, speed, childName });
    if (waiting.length > MAX_WAITING) waiting.shift();
    return;
  }
  start(text, speed, childName);
}

export function accentFromRegion(region: string | null | undefined): VoiceAccent {
  switch (region) {
    case 'GB':
      return 'en-GB';
    case 'AU':
      return 'en-AU';
    case 'IN':
      return 'en-IN';
    case 'CA':
      return 'en-CA';
    default:
      return 'en-US';
  }
}
