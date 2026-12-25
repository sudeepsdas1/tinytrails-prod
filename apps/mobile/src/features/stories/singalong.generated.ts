// Written by tools/voice/rhyme_tune.py --sing-along --app. Do not edit.
// A bundled sound (what require() gives in React Native).
type Asset = number;

export interface SingLine {
  /** When the line's first note comes, and when its last note ends (seconds into the music). */
  start: number;
  end: number;
  /** When each word's first note comes. */
  words: number[];
}

export interface SingTrack {
  audio: Asset;
  /** Length of the music, with its count-in and ending. */
  seconds: number;
  lines: SingLine[];
}

/** The sing-along music of each rhyme the app can play: the tune, no voice (see docs/voice-audio.md). */
export const SING_TRACKS: Record<string, SingTrack> = {
  'rhyme-sugar-secret': {
    audio: require('../../../assets/rhymes/rhyme-sugar-secret.m4a'),
    seconds: 39.9,
    lines: [
      { start: 2.4, end: 7.2, words: [2.4, 3.0, 3.6, 4.2, 4.8, 5.1, 5.4, 5.7, 6.0] },
      { start: 7.2, end: 12.0, words: [7.2, 7.8, 8.4, 9.6, 9.9, 10.2, 10.8, 11.1] },
      { start: 12.0, end: 16.8, words: [12.0, 12.3, 12.6, 13.2, 13.5, 14.4, 14.7, 15.0, 15.3, 15.6] },
      { start: 16.8, end: 21.6, words: [16.8, 17.1, 17.4, 18.0, 18.3, 19.2, 19.5, 19.8, 20.1, 20.7, 21.0] },
      { start: 21.6, end: 26.4, words: [21.6, 22.2, 22.8, 23.1, 24.0, 24.6, 25.2, 25.5] },
      { start: 26.4, end: 36.0, words: [26.4, 26.7, 27.6, 28.8, 29.1, 30.0, 31.2, 31.5, 32.4, 33.6, 34.2] },
    ],
  },
  'rhyme-twinkle': {
    audio: require('../../../assets/rhymes/rhyme-twinkle.m4a'),
    seconds: 39.68,
    lines: [
      { start: 2.727, end: 8.182, words: [2.727, 4.091, 5.455, 6.818] },
      { start: 8.182, end: 13.636, words: [8.182, 8.864, 9.545, 10.909, 11.591, 12.273] },
      { start: 13.636, end: 19.091, words: [13.636, 14.318, 15.682, 16.364, 17.045, 17.727] },
      { start: 19.091, end: 24.545, words: [19.091, 19.773, 20.455, 21.818, 22.5, 23.182] },
      { start: 24.545, end: 30.0, words: [24.545, 25.909, 27.273, 28.636] },
      { start: 30.0, end: 35.455, words: [30.0, 30.682, 31.364, 32.727, 33.409, 34.091] },
    ],
  },
};
