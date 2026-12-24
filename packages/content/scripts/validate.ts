import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateStoryLibrary } from '../src/storyLibrary';
import { validateLevel, type ArtMap } from '../src/validate';

const root = join(__dirname, '..');
const artMap = JSON.parse(readFileSync(join(root, 'art-map.json'), 'utf-8')) as ArtMap;
const files = ['age2_level1.json', 'age3_level2.json'];

let failed = false;
const usedKeys = new Set<string>();
for (const f of files) {
  const raw: unknown = JSON.parse(readFileSync(join(root, 'data', f), 'utf-8'));
  const res = validateLevel(raw, artMap);
  console.log(
    `${f}: ${res.stats.days} days, ${res.stats.topics} topics, ${res.stats.images} images, ${res.issues.length} issues`,
  );
  for (const i of res.issues.slice(0, 40)) console.log(`  - ${i.path}: ${i.message}`);
  if (res.issues.length > 40) console.log(`  ... and ${res.issues.length - 40} more`);
  if (res.issues.length) failed = true;
  for (const k of Object.keys(artMap)) usedKeys.add(k);
}
const concept = Object.values(artMap).filter((e) => e.kind === 'concept').length;
const missing = Object.values(artMap).filter((e) => e.status === 'missing').length;
console.log(
  `art-map: ${Object.keys(artMap).length} entries, ${concept} concept cards, ${missing} SVGs not drawn yet`,
);
const library: unknown = JSON.parse(readFileSync(join(root, 'stories', 'library.json'), 'utf-8'));
const storyProblems = validateStoryLibrary(library);
console.log(`stories/library.json: ${storyProblems.length} issues`);
for (const p of storyProblems.slice(0, 40)) console.log(`  - ${p}`);
if (storyProblems.length) failed = true;
process.exit(failed ? 1 : 0);
