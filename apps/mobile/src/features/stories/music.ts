import type { AudioPlayer } from 'expo-audio';
import { isMuted } from '@/features/audio/mute';

/** How loud the tune plays under the rhyme's words (0 to 1). */
const VOLUME = 0.22;

let player: AudioPlayer | null = null;

function ensure(): AudioPlayer | null {
  if (player) return player;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
    player = createAudioPlayer(require('../../../assets/sounds/lullaby.wav'));
    player.loop = true;
    player.volume = VOLUME;
    return player;
  } catch {
    return null;
  }
}

/** The soft music-box tune under a rhyme: starts (or carries on) unless the sound is off. */
export function playTune(): void {
  if (isMuted()) return;
  try {
    ensure()?.play();
  } catch {
    // no audio on this device right now
  }
}

export function pauseTune(): void {
  try {
    player?.pause();
  } catch {
    // already gone
  }
}

/** Stops the tune and lets go of the player (leaving the rhyme). */
export function stopTune(): void {
  try {
    player?.pause();
    player?.remove();
  } catch {
    // already gone
  }
  player = null;
}
