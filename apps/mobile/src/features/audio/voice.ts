import type { AudioPlayer } from 'expo-audio';
import { voiceClips } from './voiceClips';

let current: AudioPlayer | null = null;

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

export function stopRecordedLine(): void {
  try {
    current?.remove();
  } catch {
    // already released
  }
  current = null;
}

/**
 * Plays the recording for exactly these words, if there is one (see scripts/voice_lines.py).
 * Returns false when there is none, so the caller can fall back to text-to-speech.
 */
export function playRecordedLine(text: string): boolean {
  stopRecordedLine();
  const source = voiceClips[slug(text)];
  if (source === undefined) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
    current = createAudioPlayer(source);
    current.play();
    return true;
  } catch {
    return false;
  }
}
