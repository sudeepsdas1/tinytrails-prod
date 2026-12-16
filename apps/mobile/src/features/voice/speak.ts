import * as Speech from 'expo-speech';
import { playRecordedLine } from '@/features/audio/voice';

export type VoiceAccent = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN' | 'en-CA';
export type VoiceSpeed = 'gentle' | 'normal';

export const ACCENTS: { value: VoiceAccent; label: string }[] = [
  { value: 'en-US', label: 'US' },
  { value: 'en-GB', label: 'UK' },
  { value: 'en-AU', label: 'Australia' },
  { value: 'en-IN', label: 'India' },
  { value: 'en-CA', label: 'Canada' },
];

const RATE: Record<VoiceSpeed, number> = { gentle: 0.8, normal: 1 };

/** Plays a recorded line when there is one, otherwise the phone's text-to-speech. */
export function speak(text: string, accent: VoiceAccent, speed: VoiceSpeed): void {
  Speech.stop();
  if (playRecordedLine(text)) return;
  Speech.speak(text, { language: accent, rate: RATE[speed], pitch: 1.1 });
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
