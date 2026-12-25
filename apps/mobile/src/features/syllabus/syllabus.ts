import { level1Months, level1Outline, level1Skills, type Level1Month, type SkillArea, type SkillItem, type SkillsFile } from '@tinytrails/content';
import { giftForDay } from '@/features/gifts/gifts';

/**
 * The syllabus, worked out from the curriculum (months.json for each month's plan, skills.json for
 * what is new in it). Nothing here is written by hand except the picture chosen for each theme.
 */

/** One picture from packages/art for each month's theme (a display choice, not content). */
export const MONTH_PICTURE: Record<number, string> = {
  1: 'family_members',
  2: 'cow',
  3: 'vegetables',
  4: 'parrot',
  5: 'bus',
  6: 'giraffe',
  7: 'butterfly',
  8: 'sweater',
  9: 'clock',
  10: 'happy',
  11: 'brushing_teeth',
  12: 'birthday_cake',
};

/** The rows of a month's full plan, in the order the curriculum lists them. */
export const PLAN_ROWS = ['Letters', 'Numbers', 'Colours', 'Shapes', 'Size and position', 'Matching'] as const;

export interface MonthPlan {
  month: number;
  theme: string;
  firstDay: number;
  lastDay: number;
  picture: string;
  /** Three or four short headline goals. */
  goals: string[];
  /** The full plan rows (label and the curriculum's own words). */
  rows: { label: string; text: string }[];
  /** The month's "What your child learns" list, as months.json copies it from the month file. */
  learns: Level1Month['learns'];
  /** The toy won at the end of the month, as the curriculum names it ("a brown teddy bear"). */
  toy: string;
  /** The gift id of that toy (its 3D picture), if there is one. */
  toyId?: string;
}

export interface YearGoal {
  id: 'letters' | 'counting' | 'colours' | 'shapes' | 'positions' | 'sizes' | 'moreLess';
  big: string;
  label: string;
}

/** What a month's card shows, read from the H2 month file's "What your child learns" list. */
export interface MonthItems {
  letters: string[];
  numbers: number[];
  /** The Numbers line also says "more and less". */
  moreLess: boolean;
  colours: string[];
  shapes: string[];
  /** Size and position words, as the file says them ("in and out", "all positions"). */
  sizePosition: string[];
  tower?: number;
}

const listOf = (text: string | undefined): string[] =>
  trimNotes(text ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

/** Reads one month's lists from the file's own words (months.json `learns` is copied from it). */
export function monthItems(m: Pick<Level1Month, 'learns'>): MonthItems {
  const learns = m.learns as Record<string, string | undefined>;
  const range = /(\d+)\s*to\s*(\d+)/.exec(learns.Numbers ?? '');
  const numbers = range
    ? Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, i) => Number(range[1]) + i)
    : (trimNotes(learns.Numbers ?? '').match(/\d+/g) ?? []).map(Number);
  const sp = listOf(learns['Size and position']);
  return {
    letters: listOf(learns.Letters).filter((l) => /^[A-Z]$/.test(l)),
    numbers,
    moreLess: /more and less/i.test(learns.Numbers ?? ''),
    colours: listOf(learns.Colours),
    shapes: listOf(learns.Shapes),
    // the file sometimes names a pair twice ("big and small, big and small"); show it once
    sizePosition: [...new Set(sp.filter((x) => !/^tower of/i.test(x)))],
    tower: numberIn(learns['Size and position'], /tower of (\d+)/),
  };
}

/** "red, blue and yellow". */
export function joinAnd(list: readonly string[]): string {
  if (list.length <= 1) return list[0] ?? '';
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

/** Drops "(...)" notes and turns ";" into ",": "1 to 7 (counting aloud...); more and less" to "1 to 7, more and less". */
export function trimNotes(text: string): string {
  return text
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*;\s*/g, ', ')
    .trim();
}

/** "A, B, C, D" to "A to D"; "Y, Z, A, B, C" to "Y, Z, A to C" (runs of three or more are shortened). */
export function letterRuns(text: string): string {
  const letters = trimNotes(text)
    .split(',')
    .map((l) => l.trim())
    .filter((l) => /^[A-Z]$/.test(l));
  const runs: string[][] = [];
  for (const l of letters) {
    const run = runs[runs.length - 1];
    const prev = run?.[run.length - 1];
    if (run && prev && l.charCodeAt(0) === prev.charCodeAt(0) + 1) run.push(l);
    else runs.push([l]);
  }
  return runs.map((r) => (r.length >= 3 ? `${r[0]} to ${r[r.length - 1]}` : r.join(', '))).join(', ');
}

const newIn = (area: SkillArea | undefined, m: Level1Month): SkillItem[] =>
  area ? area.items.filter((i) => i.day >= m.firstDay && i.day <= m.lastDay) : [];

const numberIn = (text: string | undefined, pattern: RegExp): number | undefined => {
  const hit = text?.match(pattern);
  return hit ? Number(hit[1]) : undefined;
};

/** The headline goals of one month: letters and numbers, then what is new, at most four. */
export function monthGoals(m: Level1Month, prev: Level1Month | undefined, skills: SkillsFile = level1Skills): string[] {
  const area = (id: SkillArea['id']) => skills.areas.find((a) => a.id === id);
  const goals: string[] = [];
  const learns = m.learns as Record<string, string | undefined>;
  if (learns.Letters) goals.push(`Letters ${letterRuns(learns.Letters)}`);
  if (learns.Numbers) goals.push(`Numbers ${trimNotes(learns.Numbers)}`);
  const colours = newIn(area('colours'), m).map((i) => i.label);
  if (colours.length) goals.push(`${colours.length === 1 ? 'New colour' : 'New colours'}: ${joinAnd(colours)}`);
  const shapes = newIn(area('shapes'), m).map((i) => i.label);
  if (shapes.length) goals.push(`${shapes.length === 1 ? 'New shape' : 'New shapes'}: ${joinAnd(shapes)}`);
  const positions = newIn(area('positions'), m).map((i) => i.label);
  if (positions.length) goals.push(`Position words: ${positions.join(', ')}`);
  const sizes = newIn(area('sizes'), m).map((i) => i.label);
  if (sizes.length) goals.push(`Size words: ${sizes.join(', ')}`);
  const words = newIn(area('words'), m).length;
  if (words) goals.push(`${words} new theme ${words === 1 ? 'word' : 'words'}`);
  const prevLearns = prev?.learns as Record<string, string | undefined> | undefined;
  const tower = numberIn(learns['Size and position'], /tower of (\d+)/);
  if (tower && tower !== numberIn(prevLearns?.['Size and position'], /tower of (\d+)/)) goals.push(`A tower of ${tower} blocks`);
  const pairs = numberIn(learns.Matching, /pairs \((\d+) at a time\)/);
  if (pairs && pairs !== numberIn(prevLearns?.Matching, /pairs \((\d+) at a time\)/)) goals.push(`Matching pairs, ${pairs} at a time`);
  return goals.slice(0, 4);
}

export function monthPlans(months: readonly Level1Month[] = level1Months, skills: SkillsFile = level1Skills): MonthPlan[] {
  return months.map((m, i) => {
    const learns = m.learns as Record<string, string | undefined>;
    return {
      month: m.month,
      theme: m.theme,
      firstDay: m.firstDay,
      lastDay: m.lastDay,
      picture: MONTH_PICTURE[m.month] ?? 'star',
      goals: monthGoals(m, months[i - 1], skills),
      rows: PLAN_ROWS.flatMap((label) => (learns[label] ? [{ label, text: learns[label] }] : [])),
      learns: m.learns,
      toy: m.toy,
      toyId: giftForDay(m.lastDay)?.id,
    };
  });
}

/**
 * What the whole year covers, counted from the skills map: 26 letters, counting 1 to 20, 11
 * colours, 8 shapes, 10 position words (5 pairs), 4 size pairs, and more and less.
 */
export function yearGoals(skills: SkillsFile = level1Skills): YearGoal[] {
  const count = (id: SkillArea['id']) => skills.areas.find((a) => a.id === id)?.items ?? [];
  const numbers = count('numbers');
  const goals: YearGoal[] = [
    { id: 'letters', big: String(count('letters').length), label: 'Letters' },
    { id: 'counting', big: `${numbers[0]?.label ?? 1}\u2013${numbers[numbers.length - 1]?.label ?? 20}`, label: 'Counting' },
    { id: 'colours', big: String(count('colours').length), label: 'Colours' },
    { id: 'shapes', big: String(count('shapes').length), label: 'Shapes' },
    // each position item is a pair of words ("in and out")
    { id: 'positions', big: String(count('positions').length * 2), label: 'Position words' },
    { id: 'sizes', big: String(count('sizes').length), label: 'Size pairs' },
  ];
  const out = goals.filter((g) => g.big !== '0');
  if (count('more-less').length) out.push({ id: 'moreLess', big: 'More', label: 'and less' });
  return out;
}

/** "words, rhymes and stories; thinking games; ..." from the curriculum (the same every month). */
export const EVERY_DAY = (level1Months[0]?.learns as Record<string, string | undefined> | undefined)?.['Every day also'] ?? '';
export const TOTAL_DAYS = level1Outline.length;
export const TOTAL_MONTHS = level1Months.length;

export type MonthState = 'done' | 'now' | 'later';

/** Finished when every day of the month is finished; "now" when the next day to play is in it. */
export function monthState(plan: Pick<MonthPlan, 'firstDay' | 'lastDay'>, isDone: (day: number) => boolean, nextDay: number): MonthState {
  let all = true;
  for (let d = plan.firstDay; d <= plan.lastDay; d += 1) {
    if (!isDone(d)) {
      all = false;
      break;
    }
  }
  if (all) return 'done';
  return nextDay >= plan.firstDay && nextDay <= plan.lastDay ? 'now' : 'later';
}
