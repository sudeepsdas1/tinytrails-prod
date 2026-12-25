import type { AudioPlayer } from 'expo-audio';
import { isMuted } from '@/features/audio/mute';

/** The sing-along music is the only sound while a rhyme plays, so it is fairly loud. */
const VOLUME = 0.9;

let player: AudioPlayer | null = null;
let loaded: number | null = null;

function ensure(audio: number): AudioPlayer | null {
  if (player && loaded === audio) return player;
  stopSong();
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAudioPlayer } = require('expo-audio') as typeof import('expo-audio');
    player = createAudioPlayer(audio);
    player.volume = VOLUME;
    loaded = audio;
    return player;
  } catch {
    return null;
  }
}

/** Plays a rhyme's music from `at` seconds (carries on if it is already there), unless the sound is off. */
export function playSong(audio: number, at: number): void {
  if (isMuted()) return;
  const p = ensure(audio);
  if (!p) return;
  try {
    if (Math.abs(p.currentTime - at) > 0.25) void p.seekTo(at).catch(() => undefined);
    p.play();
  } catch {
    // no audio on this device right now: the words still keep time
  }
}

export function pauseSong(): void {
  try {
    player?.pause();
  } catch {
    // already gone
  }
}

/** Stops the music and lets go of the player (leaving the rhyme). */
export function stopSong(): void {
  try {
    player?.pause();
    player?.remove();
  } catch {
    // already gone
  }
  player = null;
  loaded = null;
}

/** Where the music is, in seconds, while it is playing (null when it is not). */
export function songTime(): number | null {
  try {
    return player?.playing ? player.currentTime : null;
  } catch {
    return null;
  }
}
