/**
 * Lists every sentence the recorded voice (af_heart) must say for Level 1, with the months that
 * use it. Month 0 holds the app-wide lines (praise, how-to lines, numbers, day start and end).
 * It runs the app's own activity logic (derive.ts, howto.ts), so whatever an activity can say is
 * on the list.
 *
 *   pnpm --filter mobile voice-lines      (or: cd apps/mobile && npx tsx scripts/voice-lines.ts)
 *
 * Writes tools/voice/h2/lines.json. Sentence splitting and keys match
 * src/features/audio/lines.ts and tools/voice/generate_h2.py.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Level1Day } from '../../../packages/content/src/level1/schema';
import { HOW_TO_LINES, derivePlan, spokenLines } from '../src/features/level1/derive';
import {
  ALL_DONE,
  GAME_LINES,
  LETS_GO,
  LOOK_AGAIN,
  NEW_FRIEND,
  NUMBER_WORDS,
  PRAISE,
  TOFFEE_LINE,
  cheersOf,
  playable,
  wrongLine,
} from '../src/features/level1/howto';
import { GIFTS, giftLine } from '../../../packages/models/src/gifts';
import { ANIMAL_CALL_LINES } from '../src/features/level1/animalCalls';
import { GIFT_LINES } from '../src/features/gifts/lines';
import { TROPHIES } from '../src/features/memories/trophies';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const days: Level1Day[] = JSON.parse(
  readFileSync(join(root, 'packages/content/level1/days.json'), 'utf8'),
);

const SENTENCE = /[^.!?]+(?:[.!?]+["'”’)]*|$)/g;
const sentencesOf = (t: string) =>
  (t.match(SENTENCE) ?? []).map((s) => s.trim()).filter((s) => /[A-Za-z0-9]/.test(s));
const keyOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

const lines = new Map<string, { text: string; months: Set<number>; uses: Set<'story' | 'other'> }>();
const add = (text: string | undefined, month: number, use: 'story' | 'other' = 'other') => {
  if (!text) return;
  for (const s of sentencesOf(text)) {
    const k = keyOf(s);
    if (!k) continue;
    const e = lines.get(k) ?? { text: s, months: new Set<number>(), uses: new Set() };
    e.months.add(month);
    e.uses.add(use);
    lines.set(k, e);
  }
};

// App-wide lines: the head of the old list (up to "See you tomorrow!") is greetings and praise.
const old = readFileSync(join(root, 'tools/voice/lines.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const end = old.indexOf('See you tomorrow!');
for (const l of old.slice(0, end + 1)) add(l, 0);
for (const l of [
  'Today we have 8 fun things to do.',
  'Get ready!',
  'Tap start!',
  'Tap the picture!',
  ...PRAISE,
  LOOK_AGAIN,
  ALL_DONE,
  NEW_FRIEND,
  LETS_GO,
  TOFFEE_LINE,
  ...HOW_TO_LINES,
  ...GAME_LINES,
  // A tapped animal says its call ("Moo!").
  ...ANIMAL_CALL_LINES,
  ...NUMBER_WORDS.map((w) => `${w}!`),
  ...NUMBER_WORDS,
  // A tapped letter or number says its own name.
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ...Array.from({ length: 21 }, (_, i) => String(i)),
])
  add(l, 0);

// Gifts (every 10th day) and the Memories room: each gift's line goes with the month it is won in.
for (const l of [...Object.values(GIFT_LINES), ...TROPHIES.map((t) => t.line)]) add(l, 0);
for (const g of GIFTS) add(giftLine(g), Math.ceil(g.day / 30));

for (const d of days)
  for (const a of playable(d)) {
    const m = d.month;
    // Only what the app really says: the plan's lines (letter sounds already fixed), the card's
    // cheers and its hint. The raw card text is not read out.
    for (const q of cheersOf(a)) add(q, m);
    add(wrongLine(a, 0), m);
    for (const l of spokenLines(derivePlan(a))) add(l, m);
  }

// Stories and Rhymes (packages/content/stories/library.json): every line and end question. They
// sit in their own group (100), which the app does not download ahead: a story's clips come down
// when it is first played.
const STORY_MONTH = 100;
const library: { items: { kind: 'rhyme' | 'story'; lines: string[]; question: { prompt: string } }[] } =
  JSON.parse(readFileSync(join(root, 'packages/content/stories/library.json'), 'utf8'));
for (const item of library.items) {
  // Story narration is read a little slower and warmer than the rest (tools/voice/generate_h2.py).
  for (const l of item.lines) add(l, STORY_MONTH, item.kind === 'story' ? 'story' : 'other');
  add(item.question.prompt, STORY_MONTH);
}

const out = [...lines.values()].map((e) => ({
  text: e.text,
  months: [...e.months].sort((a, b) => a - b),
  // only a sentence that nothing else says gets the story style (a clip is shared by its words)
  ...(e.uses.size === 1 && e.uses.has('story') ? { style: 'story' } : {}),
}));
mkdirSync(join(root, 'tools/voice/h2'), { recursive: true });
writeFileSync(join(root, 'tools/voice/h2/lines.json'), JSON.stringify(out, null, 1) + '\n');
console.log(
  `${out.length} unique lines; month 0: ${out.filter((l) => l.months.includes(0)).length}`,
);
