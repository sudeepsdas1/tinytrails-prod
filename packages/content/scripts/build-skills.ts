/**
 * Builds the Level 1 skills map for the parents' Learning progress page: level1/skills.json.
 *
 *   pnpm --filter @tinytrails/content skills
 *
 * Everything is read from the curriculum (level1/days.json and months.json): each skill item is
 * the thing a "Meet ..." card (or the first card of its kind) teaches, its day is the first day
 * that card is played, and its tip is that card's "why it helps". `practice` lists, for every
 * activity with taps, the items it practises, so the app can tell how the last tries went.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Level1Activity, Level1Day, Level1Month } from '../src/level1/schema';
import type { SkillArea, SkillsFile } from '../src/level1/skills';

const root = join(__dirname, '..');
const days: Level1Day[] = JSON.parse(readFileSync(join(root, 'level1/days.json'), 'utf8'));
const months: Level1Month[] = JSON.parse(readFileSync(join(root, 'level1/months.json'), 'utf8'));

type Found = { label: string; day: number; tip: string };
const areas: Record<SkillArea['id'], Map<string, Found>> = {
  letters: new Map(),
  numbers: new Map(),
  'more-less': new Map(),
  colours: new Map(),
  shapes: new Map(),
  positions: new Map(),
  sizes: new Map(),
  matching: new Map(),
  words: new Map(),
};
const practice: Record<string, string[]> = {};

const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter((s): s is string => !!s) : []);
/** "Big or small?" gives "big and small". */
const pair = (title: string): string | undefined => {
  const m = title.match(/^([A-Za-z ]+?) or ([A-Za-z ]+?)\?$/);
  return m ? `${m[1]!.toLowerCase()} and ${m[2]!.toLowerCase()}` : undefined;
};

function meet(area: SkillArea['id'], key: string, label: string, day: Level1Day, a: Level1Activity, teaches: boolean) {
  const id = `${area}:${key}`;
  const map = areas[area];
  if (teaches && !map.has(id)) map.set(id, { label, day: day.journeyDay, tip: a.whyItHelps });
  (practice[a.id] ??= []).includes(id) || practice[a.id]!.push(id);
}

/** The items an activity teaches or practises (empty for parent cards and free play). */
function read(day: Level1Day, a: Level1Activity) {
  const p = a.params;
  const kind = str(p.kind);
  if (p.offScreen) return;
  switch (a.topic) {
    case 'Alphabet': {
      const letter = str(p.letter) ?? (kind === 'letter' ? str(p.subject) : undefined) ?? day.letter;
      if (letter && /^[A-Z]$/i.test(letter)) meet('letters', letter.toUpperCase(), letter.toUpperCase(), day, a, kind === 'letter');
      return;
    }
    case 'Numbers': {
      const n = kind === 'number' ? str(p.subject) : a.component === 'count_tap' ? str(p.total) : a.component === 'drag_build' ? str(p.target) : undefined;
      if (n && /^\d+$/.test(n) && Number(n) >= 1 && Number(n) <= 20) meet('numbers', n.padStart(2, '0'), n, day, a, kind === 'number');
      return;
    }
    case 'Colours': {
      const cs = kind === 'colour' ? list([p.colour]) : a.component === 'paint' ? list([p.answerColour]) : kind === 'colours' ? list(p.baskets) : a.component === 'bubble_pop' ? list([p.colour]) : [];
      for (const c of cs) meet('colours', c, c, day, a, kind === 'colour');
      return;
    }
    case 'Shapes': {
      const ss = kind === 'shape' ? list([p.subject]) : kind === 'shape-holes' ? list(p.shapes) : kind === 'shape-in-scene' ? list([a.title.match(/^Find the (\w+)/)?.[1]]) : [];
      for (const s of ss) meet('shapes', s, s, day, a, kind === 'shape');
      return;
    }
    case 'Size and position': {
      if (kind === 'position') {
        const words = list(p.words);
        if (words.length === 2) meet('positions', words.join('-'), `${words[0]} and ${words[1]}`, day, a, true);
      } else if (kind === 'sizes' || kind === 'opposites') {
        const label = pair(a.title);
        if (label) meet('sizes', label.replace(/ and /, '-'), label, day, a, true);
      }
      return;
    }
    case 'Matching': {
      if (kind === 'same-picture') meet('matching', 'same', 'find the same', day, a, true);
      else if (kind === 'shadows') meet('matching', 'shadows', 'shadows', day, a, true);
      else if (a.component === 'memory_pairs') meet('matching', 'pairs', 'pairs', day, a, true);
      return;
    }
  }
  // Theme words: every "Tap to meet" picture card, whatever the month's topic.
  if (kind === 'pictures') for (const w of list(p.items)) meet('words', w, w, day, a, true);
}

for (const day of days) for (const a of day.activities) if (a.type !== 'revision') read(day, a);

// More and less has no card of its own: it starts in the first month whose goals list it, and is
// practised by the counting games from then on.
const moreLessMonth = months.find((m) => /more and less/i.test(m.learns.Numbers ?? ''));
if (moreLessMonth) {
  const firstCount = days
    .filter((d) => d.journeyDay >= moreLessMonth.firstDay)
    .flatMap((d) => d.activities.filter((a) => a.type !== 'revision' && a.component === 'count_tap').map((a) => ({ d, a })));
  const first = firstCount[0];
  if (first) {
    areas['more-less'].set('more-less:more-less', { label: 'more and less', day: moreLessMonth.firstDay, tip: first.a.whyItHelps });
    for (const { a } of firstCount) (practice[a.id] ??= []).push('more-less:more-less');
  }
}

const LABELS: Record<SkillArea['id'], string> = {
  letters: 'Letters',
  numbers: 'Numbers 1 to 20',
  'more-less': 'More and less',
  colours: 'Colours',
  shapes: 'Shapes',
  positions: 'Positions',
  sizes: 'Sizes',
  matching: 'Matching',
  words: 'Theme words',
};

// Keep only practice links to items that are taught somewhere.
const taught = new Set(Object.values(areas).flatMap((m) => [...m.keys()]));
for (const [k, v] of Object.entries(practice)) {
  practice[k] = v.filter((id) => taught.has(id));
  if (practice[k]!.length === 0) delete practice[k];
}

const out: SkillsFile = {
  areas: (Object.keys(areas) as SkillArea['id'][]).map((id) => ({
    id,
    label: LABELS[id],
    items: [...areas[id].entries()]
      .map(([itemId, f]) => ({ id: itemId, label: f.label, day: f.day, tip: f.tip }))
      .sort((a, b) => a.day - b.day || a.id.localeCompare(b.id)),
  })),
  practice,
};
writeFileSync(join(root, 'level1/skills.json'), JSON.stringify(out) + '\n');
for (const a of out.areas) console.log(`${a.label}: ${a.items.length}`);
console.log(`${Object.keys(practice).length} activities practise an item`);
