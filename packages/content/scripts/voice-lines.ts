/**
 * Lists every sentence the recorded voice must say for Level 1, with the months that use it.
 * Month 0 holds the app-wide lines (praise, letters, numbers, colours, day start and end).
 *
 *   pnpm --filter @tinytrails/content voice-lines
 *
 * Writes tools/voice/h2/lines.json. Sentence splitting and keys match
 * apps/mobile/src/features/audio/lines.ts and tools/voice/generate_h2.py.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Level1Day } from '../src/level1/schema';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const days: Level1Day[] = JSON.parse(readFileSync(join(here, '../level1/days.json'), 'utf8'));

const SENTENCE = /[^.!?]+(?:[.!?]+["'”’)]*|$)/g;
const sentencesOf = (t: string) => (t.match(SENTENCE) ?? []).map((s) => s.trim()).filter((s) => /[A-Za-z0-9]/.test(s));
const keyOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

const lines = new Map<string, { text: string; months: Set<number> }>();
const add = (text: string, month: number) => {
  for (const s of sentencesOf(text)) {
    const k = keyOf(s);
    const e = lines.get(k) ?? { text: s, months: new Set<number>() };
    e.months.add(month);
    lines.set(k, e);
  }
};

// App-wide lines: the head of the old list (up to "See you tomorrow!") is praise, letters, numbers, colours.
const old = readFileSync(join(root, 'tools/voice/lines.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const end = old.indexOf('See you tomorrow!');
for (const l of old.slice(0, end + 1)) add(l, 0);
for (const l of ['Today we have 8 fun things to do.', 'Get ready!', 'Tap start!', 'Tap the picture!', 'Give the phone to your grown-up.', 'Here is your toffee!']) add(l, 0);

for (const d of days)
  for (const a of d.activities) {
    add(a.voice, d.month);
    for (const q of a.quotes) add(q, d.month);
    if (a.wrongHint) add(a.wrongHint, d.month);
  }

const out = [...lines.values()].map((e) => ({ text: e.text, months: [...e.months].sort((a, b) => a - b) }));
mkdirSync(join(root, 'tools/voice/h2'), { recursive: true });
writeFileSync(join(root, 'tools/voice/h2/lines.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`${out.length} unique lines; month 0: ${out.filter((l) => l.months.includes(0)).length}`);
