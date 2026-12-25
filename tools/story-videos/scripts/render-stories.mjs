// Renders the story pictures into the app (apps/mobile/assets/stories/<id>/), as WebP:
//   scene_<n>.webp     one picture per scene, 4:5, for the picture-book player
//   cover.webp         the shelf card picture, square
//   choice_<slug>.webp the end question's answer pictures, square and see-through
// It also writes the app's picture list: apps/mobile/src/features/stories/art.generated.ts
// Scene counts and answer choices come from packages/content/stories/library.json.
// and the trail's cloud button: apps/mobile/assets/stories/cloud_button.webp (+ @2x, @3x)
// Usage: node scripts/render-stories.mjs [--ids rhyme-twinkle,...] [--preview [--cloud]]
//   --preview writes one contact sheet per story to out/story-<id>.png and nothing into the app.
// Uses the Chrome already installed on this computer (nothing is downloaded).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const repo = path.resolve(root, '../..');
const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const preview = args.includes('--preview');
const SAMPLES = ['rhyme-twinkle', 'story-lion-mouse', 'rhyme-sugar-secret'];
const ids = flag('--ids')?.split(',') ?? SAMPLES;
const browserExecutable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

const library = JSON.parse(readFileSync(path.join(repo, 'packages/content/stories/library.json'), 'utf8'));
const items = Object.fromEntries(library.items.map((i) => [i.id, i]));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const SCENE = { w: 864, h: 1080, renderW: 960, renderH: 1200 };
const COVER = { px: 480, render: 800 };
const CHOICE = { px: 360, render: 600 };

const tmp = mkdtempSync(path.join(tmpdir(), 'tt-stories-'));
console.log('Bundling…');
// One copy of three.js: the buddy figures (src/ui) come from the app's source.
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.ts'),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), three: path.join(root, 'node_modules/three') } } }),
});
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
const common = { serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions };

let n = 0;
async function still(inputProps, width, height) {
  const base = await selectComposition({ ...common, id: 'StoryStill', inputProps });
  const file = path.join(tmp, `s-${n++}.png`);
  await renderStill({ ...common, composition: { ...base, width, height }, output: file, inputProps, imageFormat: 'png' });
  return file;
}

// The trail's Stories and Rhymes button (cloud_button.webp + @2x, @3x; 100 x 80 dp).
// (Replaced on the trail by the Story Tree, scripts/render-ui.mjs; kept for reference: --cloud only.)
if (args.includes('--cloud')) {
  const base = await selectComposition({ ...common, id: 'CloudButton' });
  const file = path.join(tmp, 'cloud.png');
  await renderStill({ ...common, composition: base, output: file, imageFormat: 'png' });
  const dir = path.join(repo, 'apps/mobile/assets/stories');
  mkdirSync(dir, { recursive: true });
  for (const [suffix, k] of [['', 1], ['@2x', 2], ['@3x', 3]])
    await sharp(file).resize(100 * k, 80 * k, { kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, `cloud_button${suffix}.webp`));
  if (preview) await sharp(file).png().toFile(path.join(root, 'out', 'cloud-button.png'));
  console.log('cloud button');
}

const generated = {};
for (const id of ids) {
  const item = items[id];
  if (!item) throw new Error(`not in the library: ${id}`);
  const scenes = item.scenes.map((s) => String(s.n));
  const choices = item.question.choices;
  const scale = preview ? 0.34 : 1;
  const sw = Math.round(SCENE.renderW * scale);
  const sh = Math.round(SCENE.renderH * scale);
  const sq = Math.round(COVER.render * scale);
  console.log(`${id}: ${scenes.length} scenes, cover, ${choices.length} answers`);

  const sceneFiles = [];
  for (const p of scenes) sceneFiles.push(await still({ story: id, part: p }, sw, sh));
  const coverFile = await still({ story: id, part: 'cover' }, sq, sq);
  const choiceFiles = [];
  for (const c of choices) choiceFiles.push(await still({ story: id, part: `choice:${c}` }, Math.round(CHOICE.render * scale), Math.round(CHOICE.render * scale)));

  if (preview) {
    // contact sheet: scenes in rows of four, then the cover and the answers
    const cell = { w: sw + 8, h: sh + 8 };
    const all = [...sceneFiles, coverFile, ...choiceFiles];
    const cols = 4;
    const rows = Math.ceil(all.length / cols);
    const composites = all.map((f, i) => ({ input: f, left: (i % cols) * cell.w + 4, top: Math.floor(i / cols) * cell.h + 4 }));
    mkdirSync(path.join(root, 'out'), { recursive: true });
    const outFile = path.join(root, 'out', `story-${id}.png`);
    await sharp({ create: { width: cols * cell.w, height: rows * cell.h, channels: 4, background: '#F3EEE6' } }).composite(composites).png().toFile(outFile);
    console.log(`  ${outFile}`);
    continue;
  }

  const dir = path.join(repo, 'apps/mobile/assets/stories', id);
  mkdirSync(dir, { recursive: true });
  const entry = { scenes: [], cover: '', choices: {} };
  for (let i = 0; i < sceneFiles.length; i++) {
    const name = `scene_${i + 1}.webp`;
    await sharp(sceneFiles[i]).resize(SCENE.w, SCENE.h, { kernel: 'lanczos3' }).webp({ quality: 80, effort: 6 }).toFile(path.join(dir, name));
    entry.scenes.push(name);
  }
  await sharp(coverFile).resize(COVER.px, COVER.px, { kernel: 'lanczos3' }).webp({ quality: 82, effort: 6 }).toFile(path.join(dir, 'cover.webp'));
  entry.cover = 'cover.webp';
  for (let i = 0; i < choices.length; i++) {
    const name = `choice_${slug(choices[i])}.webp`;
    await sharp(choiceFiles[i]).resize(CHOICE.px, CHOICE.px, { kernel: 'lanczos3' }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, name));
    entry.choices[choices[i]] = name;
  }
  generated[id] = entry;
}
await browser.close({ silent: true });

if (!preview) {
  // Keep entries for stories not rendered this time.
  const listFile = path.join(repo, 'apps/mobile/src/features/stories/art.generated.ts');
  let previous = {};
  try {
    const old = readFileSync(listFile, 'utf8');
    const m = old.match(/\/\/ DATA (.*)\n/);
    if (m) previous = JSON.parse(m[1]);
  } catch {
    // first run
  }
  const all = { ...previous, ...generated };
  const req = (id, f) => `require('../../../assets/stories/${id}/${f}')`;
  const body = Object.entries(all)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, e]) => {
      const scenes = e.scenes.map((f) => `      ${req(id, f)},`).join('\n');
      const choices = Object.entries(e.choices).map(([c, f]) => `      ${JSON.stringify(c)}: ${req(id, f)},`).join('\n');
      return `  ${JSON.stringify(id)}: {\n    cover: ${req(id, e.cover)},\n    scenes: [\n${scenes}\n    ],\n    choices: {\n${choices}\n    },\n  },`;
    })
    .join('\n');
  mkdirSync(path.dirname(listFile), { recursive: true });
  writeFileSync(
    listFile,
    `// Written by tools/story-videos/scripts/render-stories.mjs. Do not edit.\n// DATA ${JSON.stringify(all)}\n` +
            `/** A bundled picture (the number Metro gives a required asset). */\ntype Asset = number;\n\nexport interface StoryArt {\n  cover: Asset;\n  scenes: Asset[];\n  choices: Record<string, Asset>;\n}\n\n` +
      `/** The bundled pictures of each story that can play offline. */\nexport const STORY_ART: Record<string, StoryArt> = {\n${body}\n};\n`,
  );
  console.log(`wrote ${listFile}`);
}
