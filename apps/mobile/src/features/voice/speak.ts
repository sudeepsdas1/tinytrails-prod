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

/**
 * Says a line in the recorded voice (af_heart). The phone's text-to-speech is never used: a line
 * with no recording stays silent (and is logged in development builds, so it can be added to
 * tools/voice/h2/lines.json). A child's name cannot be pre-recorded, so it is left out of speech.
 */
export function speak(
  text: string,
  _accent: VoiceAccent,
  speed: VoiceSpeed,
  childName?: string,
): void {
  stopRecordedLine();
  if (!text || isMuted()) return;
  const rate = speed === 'normal' ? 1.1 : 1;
  const ok = playRecordedLine(text, { childName, rate, onFail: () => undefined });
  if (!ok && __DEV__ && !missing.has(text)) {
    missing.add(text);
    console.warn(`[voice] not recorded: ${text}`);
  }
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
