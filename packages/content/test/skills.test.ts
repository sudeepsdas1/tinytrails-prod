import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Level1Day } from '../src/level1/schema';
import type { SkillsFile } from '../src/level1/skills';

const root = join(__dirname, '..');
const skills: SkillsFile = JSON.parse(readFileSync(join(root, 'level1/skills.json'), 'utf8'));
const days: Level1Day[] = JSON.parse(readFileSync(join(root, 'level1/days.json'), 'utf8'));
const area = (id: string) => skills.areas.find((a) => a.id === id)!;

test('the skills map has every area, with the counts the curriculum teaches', () => {
  const counts = Object.fromEntries(skills.areas.map((a) => [a.id, a.items.length]));
  assert.deepEqual(
    { letters: counts.letters, numbers: counts.numbers, colours: counts.colours, shapes: counts.shapes, matching: counts.matching },
    { letters: 26, numbers: 20, colours: 11, shapes: 8, matching: 3 },
  );
  assert.ok(counts['more-less'] === 1 && counts.positions! >= 5 && counts.sizes! >= 4 && counts.words! > 40);
});

test('each item starts on the day its card first teaches it', () => {
  const day = (areaId: string, label: string) => area(areaId).items.find((i) => i.label === label)?.day;
  assert.equal(day('letters', 'A'), 1);
  assert.equal(day('numbers', '1'), 1);
  assert.equal(day('numbers', '20'), 249);
  assert.equal(day('colours', 'red'), 2);
  assert.equal(day('shapes', 'circle'), 3);
  for (const a of skills.areas) for (let i = 1; i < a.items.length; i++) assert.ok(a.items[i - 1]!.day <= a.items[i]!.day);
});

test('practice links point at real activities and taught items', () => {
  const ids = new Set(days.flatMap((d) => d.activities.map((a) => a.id)));
  const items = new Set(skills.areas.flatMap((a) => a.items.map((i) => i.id)));
  for (const [activity, its] of Object.entries(skills.practice)) {
    assert.ok(ids.has(activity), activity);
    for (const it of its) assert.ok(items.has(it), it);
  }
  for (const a of skills.areas) for (const i of a.items) assert.ok(i.tip.length > 10, i.id);
});
