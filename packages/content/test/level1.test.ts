import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { daySchema, type Level1Day } from '../src/level1/schema';

const here = dirname(fileURLToPath(import.meta.url));
const days: Level1Day[] = JSON.parse(readFileSync(join(here, '../level1/days.json'), 'utf8'));
const day = (n: number) => {
  const d = days[n - 1];
  assert.ok(d, `day ${n}`);
  return d;
};

test('360 days, 2866 activities, all valid', () => {
  assert.equal(days.length, 360);
  assert.equal(days.reduce((s, d) => s + d.activities.length, 0), 2866);
  for (const d of days) assert.ok(daySchema.safeParse(d).success, d.id);
});

test('day 1: six activities, letter A, first card reads the letter and taps', () => {
  const d = day(1);
  assert.equal(d.letter, 'A');
  assert.equal(d.activities.length, 6);
  assert.equal(d.activities[0]?.component, 'tap_reveal');
  assert.equal(d.activities[0]?.params.subject, 'A');
  assert.equal(d.activities.some((a) => a.type === 'revision'), false);
});

test('day 8: two replay cards come first and point at earlier days', () => {
  const d = day(8);
  assert.deepEqual(d.activities.map((a) => a.type), ['revision', 'revision', 'solo', 'solo', 'parent', 'solo', 'solo', 'parent']);
  for (const a of d.activities.slice(0, 2)) {
    assert.ok(a.replayOf && a.replayOf.journeyDay < 8);
    assert.equal(a.params.rounds, 1);
  }
});

test('day 30: month review with the brown teddy bear prize', () => {
  const d = day(30);
  assert.equal(d.kind, 'review');
  assert.match(d.monthToy ?? '', /brown teddy bear/);
});

test('day 153: month 6 day 3, letter O', () => {
  const d = day(153);
  assert.equal(d.month, 6);
  assert.equal(d.dayInMonth, 3);
  assert.equal(d.letter, 'O');
});

test('day 360: last day, gold racing car', () => {
  const d = day(360);
  assert.equal(d.month, 12);
  assert.match(d.monthToy ?? '', /gold racing car/);
});

test('every month has exactly one prize day', () => {
  for (let m = 1; m <= 12; m++) assert.equal(days.filter((d) => d.month === m && d.monthToy).length, 1);
});
