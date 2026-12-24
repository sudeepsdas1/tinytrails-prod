import type { SkillArea, SkillItem, SkillsFile } from '@tinytrails/content';
import type { Try } from './practice';

/** "Practised well": at most this many wrong taps across the last two tries. */
export const WELL_MAX_MISSES = 1;
const LAST_TRIES = 2;

export interface AreaProgress {
  area: SkillArea;
  /** Items whose teaching day is finished, in teaching order. */
  learned: SkillItem[];
  /** Learned items whose last two tries had at most one wrong tap between them. */
  well: SkillItem[];
  /** Learned items whose last two tries had more wrong taps: worth another go together. */
  again: SkillItem[];
  /** The next item still to be taught, or null when the area is complete. */
  next: SkillItem | null;
  /** Learned out of all, 0 to 1. */
  share: number;
}

export interface LearningProgress {
  areas: AreaProgress[];
  learnedCount: number;
  totalCount: number;
  wellCount: number;
}

/** Wrong taps of each item's tries, newest last. */
function triesByItem(skills: SkillsFile, tries: readonly Try[]): Map<string, number[]> {
  const out = new Map<string, number[]>();
  for (const t of tries)
    for (const item of skills.practice[t.a] ?? []) {
      const list = out.get(item) ?? [];
      list.push(t.m);
      out.set(item, list);
    }
  return out;
}

/** The child's progress in every skill area, from the finished days and the recorded tries. */
export function learningProgress(skills: SkillsFile, isDone: (day: number) => boolean, tries: readonly Try[]): LearningProgress {
  const byItem = triesByItem(skills, tries);
  const areas = skills.areas.map((area): AreaProgress => {
    const learned = area.items.filter((i) => isDone(i.day));
    const well: SkillItem[] = [];
    const again: SkillItem[] = [];
    for (const i of learned) {
      const last = (byItem.get(i.id) ?? []).slice(-LAST_TRIES);
      if (last.length < LAST_TRIES) continue;
      if (last.reduce((a, b) => a + b, 0) <= WELL_MAX_MISSES) well.push(i);
      else again.push(i);
    }
    return {
      area,
      learned,
      well,
      again,
      next: area.items.find((i) => !isDone(i.day)) ?? null,
      share: area.items.length ? learned.length / area.items.length : 0,
    };
  });
  return {
    areas,
    learnedCount: areas.reduce((n, a) => n + a.learned.length, 0),
    totalCount: areas.reduce((n, a) => n + a.area.items.length, 0),
    wellCount: areas.reduce((n, a) => n + a.well.length, 0),
  };
}

const NUMBER_WORDS: Record<string, string> = { letters: 'letters', colours: 'colours', shapes: 'shapes' };

/** "1 to 5" when the numbers met run on from 1, otherwise "5 numbers". */
function numbersText(items: SkillItem[]): string {
  const ns = items.map((i) => Number(i.label)).sort((a, b) => a - b);
  if (ns.length === 0) return '';
  const run = ns.every((n, k) => n === k + 1);
  return run ? (ns.length === 1 ? 'the number 1' : `the numbers 1 to ${ns.length}`) : `${ns.length} numbers`;
}

/** One friendly sentence for the top of the page, built from the numbers (no judging words). */
export function summarySentence(name: string, p: LearningProgress): string {
  const who = name || 'Your child';
  const get = (id: SkillArea['id']) => p.areas.find((a) => a.area.id === id);
  const parts: string[] = [];
  for (const id of ['letters', 'colours', 'shapes'] as const) {
    const a = get(id);
    if (a && a.learned.length > 0) parts.push(`${a.learned.length} ${a.learned.length === 1 ? NUMBER_WORDS[id]!.replace(/s$/, '') : NUMBER_WORDS[id]}`);
  }
  const numbers = get('numbers');
  if (numbers && numbers.learned.length > 0) parts.splice(1, 0, numbersText(numbers.learned));
  if (parts.length === 0) return `${who} is just starting the trail. The first new things come on day 1.`;
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `${who} has met ${list} so far.`;
}
