import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { validateStoryLibrary, type StoryLibrary } from '../src/storyLibrary';

const root = join(__dirname, '..');
const library = JSON.parse(readFileSync(join(root, 'stories', 'library.json'), 'utf8')) as StoryLibrary;
const doc = readFileSync(join(root, '..', '..', 'docs', 'TINY_TRAILS_STORIES_AND_RHYMES.md'), 'utf8');

test('the story library validates: answers among choices, every line in a scene', () => {
  assert.deepEqual(validateStoryLibrary(library), []);
  assert.equal(library.items.length, 39);
});

test('traditional rhymes keep their words exactly as written in the document', () => {
  for (const item of library.items.filter((i) => i.source === 'traditional')) {
    const section = doc.split(`**ID:** \`${item.id}\``)[1]!.split(/^### /m)[0]!;
    const written = section
      .split('\n')
      .filter((l) => /^\s*>\s/.test(l))
      .map((l) => l.replace(/^\s*>\s*/, '').trim());
    // Old MacDonald: the document writes the cow verse once and says to repeat it per animal.
    const got = item.id === 'rhyme-old-macdonald' ? item.lines.slice(0, written.length) : item.lines;
    assert.deepEqual(got, written, item.id);
  }
});

test('the validator catches a wrong answer and a line left out of every scene', () => {
  const item = structuredClone(library.items[0]!);
  item.question.answer = 'moon';
  item.scenes[0]!.lines = [];
  const problems = validateStoryLibrary({ version: 1, items: [item] });
  assert.ok(problems.some((p) => p.includes('not one of the choices')));
  assert.ok(problems.some((p) => p.includes('line 1 is not in any scene')));
});

test('a rhyme rhythm marks the words of its own line, with a tempo', () => {
  const twinkle = library.items.find((i) => i.id === 'rhyme-twinkle')!;
  assert.equal(twinkle.bpm, 88);
  assert.equal(twinkle.rhythm?.[0], 'TWIN-kle TWIN-kle LIT-tle STAR');
  const item = structuredClone(twinkle);
  item.rhythm![1] = 'HOW i WON-der WHERE you ARE';
  delete item.bpm;
  const problems = validateStoryLibrary({ version: 1, items: [item] });
  assert.ok(problems.some((p) => p.includes('rhythm line 2 does not match')));
  assert.ok(problems.some((p) => p.includes('needs a bpm')));
});
