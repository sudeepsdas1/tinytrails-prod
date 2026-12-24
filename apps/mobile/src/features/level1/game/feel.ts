import { create } from 'zustand';

/**
 * What the buddy in the corner of the game board is doing. Games call `cheer` on a right answer
 * and `hmm` on a wrong one; `beat` changes on every call so the same mood can play twice in a row.
 */
interface GameFeel {
  mood: 'idle' | 'cheer' | 'hmm';
  beat: number;
  /** Wrong taps since the game started (for the grown-ups' Learning progress). */
  misses: number;
  cheer: () => void;
  hmm: () => void;
  reset: () => void;
}

export const useGameFeel = create<GameFeel>()((set) => ({
  mood: 'idle',
  beat: 0,
  misses: 0,
  cheer: () => set((s) => ({ mood: 'cheer', beat: s.beat + 1 })),
  hmm: () => set((s) => ({ mood: 'hmm', beat: s.beat + 1, misses: s.misses + 1 })),
  reset: () => set({ mood: 'idle', beat: 0, misses: 0 }),
}));

/** For game code outside React render. */
export const gameFeel = {
  cheer: () => useGameFeel.getState().cheer(),
  hmm: () => useGameFeel.getState().hmm(),
};
