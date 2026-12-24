// Renders the gift art into the app's assets (apps/mobile/assets/gifts), as WebP:
//   gift_<id>.webp (+ @2x, @3x)     shelf picture with a soft shadow
//   gift_<id>_soon.webp (+ @2x, @3x) a soft glowing outline, for a gift still to come
//   gift_<id>_spin.webp             one full turn (animated), for the unboxing
//   box_<plain|gold>_<0..3>.webp (+ @2x, @3x)  the wrapped box, ribbon tight (0) to fallen off (3)
//   box_<plain|gold>_open.webp      the lid lifting off (animated, plays once)
//   box_<plain|gold>_opened.webp (+ @2x, @3x)  the box standing open, lid beside it
//   trophy_<emblem>.webp, trophy_<emblem>_soon.webp (+ @2x, @3x)  Memories trophies, won and still to come
//   room_top, room_row, room_shelf (+ @2x, @3x)  the treehouse room: its top, one shelf row, a shelf
// It also writes the app's picture list: apps/mobile/src/features/gifts/art.generated.ts
// Usage: node scripts/render-gifts.mjs [--only still|spin|box|trophy|room] [--ids ball,duck] [--out <dir>]
// Uses the Chrome already installed on this computer (nothing is downloaded).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = flag('--only');
const out = path.resolve(root, flag('--out') ?? '../../apps/mobile/assets/gifts');
const browserExecutable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

// The gift ids, in order (packages/models/src/gifts.ts). Kept here so this script needs no TypeScript.
const ALL_IDS = [
  'ball', 'duck', 'teddy_brown', 'blocks', 'xylophone', 'red_car', 'rings', 'shape_sorter', 'panda',
  'watering_can', 'tricycle', 'blue_bus', 'spinning_top', 'toy_phone', 'bunny', 'drum', 'kite',
  'fire_engine', 'boat', 'bubble_wand', 'elephant', 'puzzle_box', 'rocket', 'green_train', 'aeroplane',
  'tea_set', 'lion', 'rattle', 'bucket_spade', 'auto_rickshaw', 'toy_piano', 'dinosaur', 'polar_bear',
  'star_wand', 'guitar', 'gold_car',
];
const ids = flag('--ids')?.split(',') ?? ALL_IDS;
const EMBLEMS = ['star', 'flame', 'blocks', 'abacus', 'book', 'note'];

const GIFT_DP = 80; // shelf spot
const BOX_DP = 200; // unboxing
const SPIN_PX = 220;
const SPIN_FRAMES = 20;
const OPEN_PX = 400;
const OPEN_FRAMES = 12;

mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), 'tt-gifts-'));
const written = [];

console.log('Bundling…');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
const common = { serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions };

async function still(id, inputProps, px, pxHigh = px) {
  const base = await selectComposition({ ...common, id, inputProps });
  const file = path.join(tmp, `${id}-${written.length}-${Date.now()}.png`);
  await renderStill({ ...common, composition: { ...base, width: px, height: pxHigh }, output: file, inputProps, imageFormat: 'png' });
  return file;
}

async function frames(id, inputProps, px, count) {
  const base = await selectComposition({ ...common, id, inputProps });
  const dir = mkdtempSync(path.join(tmp, 'f-'));
  await renderFrames({
    ...common, composition: { ...base, width: px, height: px, durationInFrames: count }, inputProps, outputDir: dir, imageFormat: 'png',
    onStart: () => undefined, onFrameUpdate: () => undefined,
  });
  return readdirSync(dir).filter((f) => f.endsWith('.png')).sort().map((f) => path.join(dir, f));
}

async function writeScaled(input, name, dp, dpHigh = dp) {
  for (const [suffix, scale] of [['', 1], ['@2x', 2], ['@3x', 3]]) {
    const file = path.join(out, `${name}${suffix}.webp`);
    await sharp(input).resize(dp * scale, dpHigh * scale, { kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(file);
    written.push(file);
  }
}

async function writeAnimated(files, name, px, opts) {
  const scaled = await Promise.all(files.map((f) => sharp(f).resize(px, px, { kernel: 'lanczos3' }).png().toBuffer()));
  const file = path.join(out, `${name}.webp`);
  await sharp(scaled, { join: { animated: true } })
    .webp({ quality: opts.quality, alphaQuality: 80, effort: 6, loop: opts.loop, delay: Array(files.length).fill(Math.round(1000 / 30)) })
    .toFile(file);
  written.push(file);
}

/** A soft, glowing outline of a gift that is still to come: a pale silhouette with a warm glow. */
async function soonFrom(png) {
  const px = GIFT_DP * 3;
  return outlineFrom(png, px);
}

async function outlineFrom(png, px) {
  const alpha = await sharp(png).resize(px, px).ensureAlpha().extractChannel('alpha').toBuffer();
  const shape = async (colour, a, blur) => {
    let mask = sharp(alpha);
    if (blur) mask = mask.blur(blur);
    const m = await mask.linear(a, 0).toBuffer();
    return sharp({ create: { width: px, height: px, channels: 3, background: colour } }).joinChannel(m).png().toBuffer();
  };
  const glow = await shape('#FFE7A8', 1.4, 7);
  const fill = await shape('#FFFFFF', 0.6, 0);
  return sharp({ create: { width: px, height: px, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: glow }, { input: fill }])
    .png()
    .toBuffer();
}

if (!only || only === 'still')
  for (const id of ids) {
    const png = await still('GiftStill', { id, shadow: true }, GIFT_DP * 6);
    await writeScaled(png, `gift_${id}`, GIFT_DP);
    const outline = await soonFrom(await still('GiftStill', { id, shadow: false }, GIFT_DP * 3));
    await writeScaled(outline, `gift_${id}_soon`, GIFT_DP);
    console.log(`gift_${id}`);
  }

if (!only || only === 'box')
  for (const golden of [false, true]) {
    const kind = golden ? 'gold' : 'plain';
    for (let ribbon = 0; ribbon <= 3; ribbon++) {
      const png = await still('GiftBoxStill', { golden, ribbon }, BOX_DP * 3);
      await writeScaled(png, `box_${kind}_${ribbon}`, BOX_DP);
    }
    await writeAnimated(await frames('GiftBoxOpen', { golden, ribbon: 3 }, OPEN_PX, OPEN_FRAMES), `box_${kind}_open`, OPEN_PX, { quality: 80, loop: 1 });
    await writeScaled(await still('GiftBoxStill', { golden, ribbon: 3, opened: true }, BOX_DP * 3), `box_${kind}_opened`, BOX_DP);
    console.log(`box_${kind}`);
  }

if (!only || only === 'spin')
  for (const id of ids) {
    await writeAnimated(await frames('GiftSpin', { id, shadow: false }, SPIN_PX * 2, SPIN_FRAMES), `gift_${id}_spin`, SPIN_PX, { quality: 72, loop: 0 });
    console.log(`gift_${id}_spin`);
  }

if (!only || only === 'trophy')
  for (const emblem of EMBLEMS) {
    await writeScaled(await still('TrophyStill', { emblem, shadow: true }, GIFT_DP * 6), `trophy_${emblem}`, GIFT_DP);
    const outline = await outlineFrom(await still('TrophyStill', { emblem, shadow: false }, GIFT_DP * 3), GIFT_DP * 3);
    await writeScaled(outline, `trophy_${emblem}_soon`, GIFT_DP);
    console.log(`trophy_${emblem}`);
  }

if (!only || only === 'room') {
  // The room is drawn in pieces that scroll with the shelves (a repeating background behind a
  // scrolling list was slow on low-end phones): one shelf row (180 dp, exactly one wall tile
  // tall, so rows join without a seam) and the room's top with the window.
  const wall = await sharp(await still('WallTile', {}, 540)).png().toBuffer();
  const top = await sharp(await still('RoomTop', {}, 1080, 720)).png().toBuffer();
  const plank = await still('ShelfPlank', {}, 1080, 150);
  await writeScaled(plank, 'room_shelf', 360, 50); // the little shelf the unboxed gift lands on
  const shelf = await sharp(plank).resize(1080, 132).png().toBuffer();
  const wallOf = (w, h) => {
    const tiles = [];
    for (let y = 0; y < h; y += 540) for (let x = 0; x < w; x += 540) tiles.push({ input: wall, left: x, top: y });
    return sharp({ create: { width: w, height: h, channels: 4, background: '#F2C49A' } }).composite(tiles).png().toBuffer();
  };
  const row = await sharp(await wallOf(1080, 540)).composite([{ input: shelf, left: 0, top: 540 - 132 }]).png().toBuffer();
  await writeScaled(row, 'room_row', 360, 180);
  const head = await sharp(await wallOf(1080, 720)).composite([{ input: top, left: 0, top: 0 }]).png().toBuffer();
  await writeScaled(head, 'room_top', 360, 240);
  console.log('room');
}

// The app's picture list. Metro needs a plain require() for each file, so it is written out here.
{
  const req = (name) => `require('../../../assets/gifts/${name}.webp') as number`;
  const lines = [
    '// Written by tools/story-videos/scripts/render-gifts.mjs. Do not edit by hand.',
        '',
    'export const GIFT_ART: Record<string, { still: number; soon: number; spin: number }> = {',
    ...ALL_IDS.map((id) => `  ${id}: { still: ${req(`gift_${id}`)}, soon: ${req(`gift_${id}_soon`)}, spin: ${req(`gift_${id}_spin`)} },`),
    '};',
    '',
    'export const BOX_ART = {',
    ...['plain', 'gold'].map((k) => `  ${k}: { ribbon: [${[0, 1, 2, 3].map((r) => req(`box_${k}_${r}`)).join(', ')}], open: ${req(`box_${k}_open`)}, opened: ${req(`box_${k}_opened`)} },`),
    '} as const;',
    '',
    'export const TROPHY_ART: Record<string, { still: number; soon: number }> = {',
    ...EMBLEMS.map((e) => `  ${e}: { still: ${req(`trophy_${e}`)}, soon: ${req(`trophy_${e}_soon`)} },`),
    '};',
    '',
    `export const ROOM_ART = { top: ${req('room_top')}, row: ${req('room_row')}, shelf: ${req('room_shelf')} } as const;`,
    '',
  ];
  const file = path.resolve(root, '../../apps/mobile/src/features/gifts/art.generated.ts');
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, lines.join('\n'));
}

await browser.close({ silent: true });
rmSync(tmp, { recursive: true, force: true });
let total = 0;
for (const f of written) total += statSync(f).size;
console.log(`${written.length} files, ${(total / 1024).toFixed(0)} KB in all, written to ${out}`);
for (const f of written.filter((f) => statSync(f).size > 300 * 1024)) console.log(`  over 300 KB: ${path.basename(f)}`);
