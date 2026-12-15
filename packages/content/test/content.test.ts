import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getDay, getLevel, getTopic } from '../src';
import { validateLevel, type ArtMap } from '../src/validate';

const root = join(__dirname, '..');
const artMap = JSON.parse(readFileSync(join(root, 'art-map.json'), 'utf-8')) as ArtMap;
const load = (f: string) => JSON.parse(readFileSync(join(root, 'data', f), 'utf-8')) as any;

test('both levels validate with no issues', () => {
  for (const f of ['age2_level1.json', 'age3_level2.json']) {
    const res = validateLevel(load(f), artMap);
    assert.deepEqual(res.issues, [], f);
  }
});

test('art map covers exactly the images the content uses', () => {
  const used = new Set<string>();
  for (const f of ['age2_level1.json', 'age3_level2.json']) {
    for (const day of load(f).days)
      for (const t of day.topics)
        for (const it of [...t.content, ...(t.revisionFirst.items ?? [])]) used.add(it.image);
  }
  assert.equal(used.size, 667);
  assert.deepEqual([...used].sort(), Object.keys(artMap).sort());
});

test('validator catches a wrong topic count', () => {
  const spec = load('age2_level1.json');
  spec.days[10].topics.pop();
  const res = validateLevel(spec, artMap);
  assert.ok(res.issues.some((i) => i.message.includes('expected 4')));
});

test('validator catches a revision link that is not 2 or 3 days back', () => {
  const spec = load('age2_level1.json');
  const r = spec.days[20].topics[0].revisionFirst;
  r.fromDay = 10;
  const res = validateLevel(spec, artMap);
  assert.ok(res.issues.some((i) => i.message.includes('must be 2 or 3')));
});

test('validator catches a revision link to a topic that does not exist', () => {
  const spec = load('age3_level2.json');
  spec.days[30].topics[1].revisionFirst.fromTopicId = 'a3-d999-t1';
  const res = validateLevel(spec, artMap);
  assert.ok(res.issues.some((i) => i.message.includes('does not exist')));
});

test('validator catches an unknown component id', () => {
  const spec = load('age2_level1.json');
  spec.days[5].topics[0].component = 'confetti_cannon';
  const res = validateLevel(spec, artMap);
  assert.ok(res.issues.length > 0);
});

test('validator catches an image with no art mapping', () => {
  const spec = load('age2_level1.json');
  spec.days[0].topics[0].content[0].image = 'img/not_in_map.jpg';
  const res = validateLevel(spec, artMap);
  assert.ok(res.issues.some((i) => i.message.includes('no art mapping')));
});

test('loader returns days and topics', () => {
  assert.equal(getLevel(1).levelInfo.topicsPerDay, 4);
  assert.equal(getLevel(2).levelInfo.topicsPerDay, 5);
  assert.equal(getDay(1, 1)?.id, 'a2-d001');
  assert.equal(getDay(2, 365)?.id, 'a3-d365');
  assert.equal(getDay(1, 366), undefined);
  assert.equal(getTopic('a2-d001-t1')?.component, 'tap_reveal');
  assert.equal(getTopic('a3-d007-t5')?.id, 'a3-d007-t5');
  assert.equal(getTopic('nonsense'), undefined);
  assert.equal(getTopic('a2-d001-t9'), undefined);
});
