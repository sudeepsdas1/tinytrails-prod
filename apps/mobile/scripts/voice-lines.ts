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
import { derivePlan } from '../src/features/level1/derive';
import {
  ALL_DONE,
  HOW_TO,
  LETS_GO,
  LOOK_AGAIN,
  NEW_FRIEND,
  NUMBER_WORDS,
  PRAISE,
  TOFFEE_LINE,
  cheersOf,
  howToFor,
  playable,
  quotedIn,
  wrongLine,
} from '../src/features/level1/howto';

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

const lines = new Map<string, { text: string; months: Set<number> }>();
const add = (text: string | undefined, month: number) => {
  if (!text) return;
  for (const s of sentencesOf(text)) {
    const k = keyOf(s);
    if (!k) continue;
    const e = lines.get(k) ?? { text: s, months: new Set<number>() };
    e.months.add(month);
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
  ...Object.values(HOW_TO),
  ...NUMBER_WORDS.map((w) => `${w}!`),
  ...NUMBER_WORDS,
])
  add(l, 0);

for (const d of days)
  for (const a of playable(d)) {
    const m = d.month;
    add(a.voice, m);
    for (const q of a.quotes) add(q, m);
    for (const q of quotedIn(a.wrongHint)) add(q, m);
    for (const q of cheersOf(a)) add(q, m);
    add(wrongLine(a, 0), m);
    const plan = derivePlan(a);
    add(howToFor(a, plan), m);
    if (plan.mode === 'rounds')
      for (const r of plan.rounds) {
        add(r.say, m);
        add(r.after, m);
      }
    else if (plan.mode !== 'parent') add(plan.say, m);
  }

const out = [...lines.values()].map((e) => ({
  text: e.text,
  months: [...e.months].sort((a, b) => a - b),
}));
mkdirSync(join(root, 'tools/voice/h2'), { recursive: true });
writeFileSync(join(root, 'tools/voice/h2/lines.json'), JSON.stringify(out, null, 1) + '\n');
console.log(
  `${out.length} unique lines; month 0: ${out.filter((l) => l.months.includes(0)).length}`,
);
