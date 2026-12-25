import { level1Months, level1Outline, level1Skills } from '@tinytrails/content';
import type { TrophyEmblem } from '@tinytrails/models';

/** What the trophies are worked out from. */
export interface TrophyStats {
  /** Journey days finished. */
  isDone: (day: number) => boolean;
  daysDone: number;
  /** Most days in a row ever. */
  longestStreak: number;
  /** Stories, and rhymes, heard to the end (hearing one again counts too). */
  storiesHeard: number;
  rhymesHeard: number;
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

/** The day the last item of a skill area is first taught (from the skills map). */
function lastFirstDay(area: string): number {
  const items = level1Skills.areas.find((a) => a.id === area)?.items ?? [];
  return items.length ? Math.max(...items.map((i) => i.day)) : Number.POSITIVE_INFINITY;
}
/** All 11 colours, and all 8 shapes, have been met once these days are finished. */
export const ALL_COLOURS_DAY = lastFirstDay('colours');
export const ALL_SHAPES_DAY = lastFirstDay('shapes');
/** Stories (and rhymes) heard to the end for a Story star (and a Rhyme star). */
export const LISTENS_FOR_STAR = 10;

/** How many months have every one of their days finished. */
export function monthsFinished(isDone: (day: number) => boolean): number {
  return level1Months.filter((m) => {
    for (let d = m.firstDay; d <= m.lastDay; d += 1) if (!isDone(d)) return false;
    return true;
  }).length;
}

export const TROPHIES: Trophy[] = [
  { id: 'first-day', emblem: 'cup', label: 'First day', line: 'You finished your first day!', earned: (s) => s.daysDone >= 1 },
  { id: 'streak7', emblem: 'starMedal', label: '7 days in a row', line: 'Seven days in a row!', earned: (s) => s.longestStreak >= 7 },
  { id: 'letters', emblem: 'letters', label: 'All 26 letters', line: 'You met every letter!', earned: (s) => s.isDone(ALL_LETTERS_DAY) },
  { id: 'count20', emblem: 'numbers', label: 'Counted to 20', line: 'You counted to twenty!', earned: (s) => s.isDone(COUNT_TO_20_DAY) },
  { id: 'colours', emblem: 'rainbow', label: 'All 11 colours', line: 'You know all the colours of the rainbow!', earned: (s) => s.isDone(ALL_COLOURS_DAY) },
  { id: 'shapes', emblem: 'crown', label: 'All 8 shapes', line: 'You met every shape!', earned: (s) => s.isDone(ALL_SHAPES_DAY) },
  { id: 'story', emblem: 'storyStar', label: '10 stories', line: 'Story star!', earned: (s) => s.storiesHeard >= LISTENS_FOR_STAR },
  { id: 'rhyme', emblem: 'rhymeStar', label: '10 rhymes', line: 'Rhyme star!', earned: (s) => s.rhymesHeard >= LISTENS_FOR_STAR },
  { id: 'forest', emblem: 'forestMedal', label: 'A whole month', line: 'You finished a whole month!', earned: (s) => monthsFinished(s.isDone) >= 1 },
];

export const earnedTrophies = (s: TrophyStats): Trophy[] => TROPHIES.filter((t) => t.earned(s));
