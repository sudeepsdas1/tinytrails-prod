import { level1Outline } from '@tinytrails/content';
import type { TrophyEmblem } from '@tinytrails/models';

/** What the trophies are worked out from. */
export interface TrophyStats {
  /** Journey days finished. */
  isDone: (day: number) => boolean;
  daysDone: number;
  /** Most days in a row ever. */
  longestStreak: number;
  /** Stars from the Stories and Rhymes shelf (not built yet, so always false for now). */
  storyStar: boolean;
  rhymeStar: boolean;
}

export interface Trophy {
  id: string;
  emblem: TrophyEmblem;
  /** Shown under the trophy, for the grown-up. */
  label: string;
  /** What the buddy says when the child taps a won trophy. */
  line: string;
  earned: (s: TrophyStats) => boolean;
}

/** The day the last letter (Z) is first taught: every letter has been met once it is finished. */
export const ALL_LETTERS_DAY = level1Outline.find((d) => d.letter === 'Z')?.day ?? 94;
/**
 * The day "Meet the number 20" is first played (checked against the curriculum in the tests; the
 * day outline has no number field to read it from).
 */
export const COUNT_TO_20_DAY = 249;

export const TROPHIES: Trophy[] = [
  { id: 'first-day', emblem: 'star', label: 'First day', line: 'You finished your first day!', earned: (s) => s.daysDone >= 1 },
  { id: 'streak7', emblem: 'flame', label: '7 days in a row', line: 'Seven days in a row!', earned: (s) => s.longestStreak >= 7 },
  { id: 'letters', emblem: 'blocks', label: 'Met every letter', line: 'You met every letter!', earned: (s) => s.isDone(ALL_LETTERS_DAY) },
  { id: 'count20', emblem: 'abacus', label: 'Counted to 20', line: 'You counted to twenty!', earned: (s) => s.isDone(COUNT_TO_20_DAY) },
  { id: 'story', emblem: 'book', label: 'Story star', line: 'Story star!', earned: (s) => s.storyStar },
  { id: 'rhyme', emblem: 'note', label: 'Rhyme star', line: 'Rhyme star!', earned: (s) => s.rhymeStar },
];

export const earnedTrophies = (s: TrophyStats): Trophy[] => TROPHIES.filter((t) => t.earned(s));
