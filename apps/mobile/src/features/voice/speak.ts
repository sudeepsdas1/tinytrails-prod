import * as Speech from 'expo-speech';
import { withoutName } from '@/features/audio/lines';
import { clipUrls, playRecordedLine } from '@/features/audio/voice';

export type VoiceAccent = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN' | 'en-CA';
export type VoiceSpeed = 'gentle' | 'normal';

export const ACCENTS: { value: VoiceAccent; label: string }[] = [
  { value: 'en-US', label: 'US' },
  { value: 'en-GB', label: 'UK' },
  { value: 'en-AU', label: 'Australia' },
  { value: 'en-IN', label: 'India' },
  { value: 'en-CA', label: 'Canada' },
];

const RATE: Record<VoiceSpeed, number> = { gentle: 0.9, normal: 1 };

export interface DeviceVoice {
  identifier: string;
  language: string;
  quality: string;
}

/**
 * The most natural installed voice for an accent that also works offline. Android's generic
 * "-language" voice sounds flat and "-network" voices need a connection, so both are skipped.
 */
export function pickVoice(voices: readonly DeviceVoice[], accent: VoiceAccent): string | undefined {
  const usable = voices
    .filter((v) => v.language.replace('_', '-').toLowerCase() === accent.toLowerCase())
    .filter((v) => !/-(network|language)$/i.test(v.identifier))
    .sort((a, b) => a.identifier.localeCompare(b.identifier));
  return (usable.find((v) => v.quality === 'Enhanced') ?? usable[0])?.identifier;
}

let installed: DeviceVoice[] = [];
let loading = false;

/** The phone's voice list arrives late on Android, so keep asking until it is there. */
function loadVoices(): void {
  if (loading || installed.length > 0) return;
  loading = true;
  Speech.getAvailableVoicesAsync()
    .then((v) => {
      installed = v;
    })
    .catch(() => undefined)
    .finally(() => {
      loading = false;
    });
}

const clipsExist = (text: string, name: string) => clipUrls(text, name) !== null;

/** Plays the hosted recording when there is one, otherwise the phone's text-to-speech. */
export function speak(
  text: string,
  accent: VoiceAccent,
  speed: VoiceSpeed,
  childName?: string,
): void {
  Speech.stop();
  const sayWithPhone = (what: string = text, onDone?: () => void) => {
    loadVoices();
    const voice = pickVoice(installed, accent);
    Speech.speak(what, {
      language: accent,
      rate: RATE[speed],
      pitch: 1,
      ...(voice ? { voice } : {}),
      ...(onDone ? { onDone } : {}),
    });
  };
  // Recordings are already at the gentle pace.
  const rate = speed === 'normal' ? 1.1 : 1;
  const play = () => playRecordedLine(text, { childName, rate, onFail: () => sayWithPhone() });
  // A name cannot be recorded in advance: the phone says it, then the recording follows.
  if (childName && withoutName(text, childName) !== text && clipsExist(text, childName)) {
    sayWithPhone(childName, play);
    return;
  }
  if (play()) return;
  sayWithPhone();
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
