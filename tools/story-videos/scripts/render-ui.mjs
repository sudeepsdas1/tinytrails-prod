// Renders the polish-round 3D pieces (src/ui/UiArt.tsx) into the app as WebP, see-through:
//   apps/mobile/assets/ui/play_button.webp     the trail's play button (+ play_shadow.webp, its soft ground shadow)
//   apps/mobile/assets/ui/story_entry.webp     the trail's Stories and Rhymes entry, with a white and ink outline
//   apps/mobile/assets/ui/buddy/<kind>_<pose>.webp   each buddy's head: idle and blink (same crop for both)
//   apps/mobile/assets/blocks/block_<tone>.webp     blank 3D toy blocks for letters and numbers, with their soft shadow
// and the app's lists: apps/mobile/src/features/ui3d/art.generated.ts (and blocks.generated.ts with --blocks)
// Each picture is written at 1x, @2x and @3x.
//
// Usage:
//   node scripts/render-ui.mjs --preview                 both play styles and both Stories entries side by side
//                                                        on a forest background, and every buddy pose (out/ui-*.png)
//   node scripts/render-ui.mjs --play gumdrop --entry tree [--buddies]   writes the chosen ones into the app
//   node scripts/render-ui.mjs --front-preview          the standing play buttons and some buddy heads (out/ui-front.png)
//   node scripts/render-ui.mjs --block-preview          both toy block styles in every colour (out/ui-blocks.png)
//   node scripts/render-ui.mjs --blocks classic         writes the chosen block style into the app
// Uses the Chrome already installed on this computer (nothing is downloaded).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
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
const play = flag('--play');
const entry = flag('--entry');
const buddies = args.includes('--buddies');
const blocks = flag('--blocks');
const blockPreview = args.includes('--block-preview');
const frontPreview = args.includes('--front-preview');
const browserExecutable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

const KINDS = ['lion', 'bunny', 'panda', 'fox', 'owl', 'elephant', 'koala', 'tiger'];
// The day screen's buddy is just its head (polish round 2): eyes open and a blink.
const POSES = ['idle', 'blink'];
const INK = [0x2b, 0x2d, 0x42];
/** Sizes in dp (the app lays them out at these sizes). */
const PLAY_DP = 96;
/** The play button's picture: 96 x 80 dp lying down (gumdrop, jelly), 96 dp square standing up (front). */
const isFront = (style) => style === 'front' || style === 'frontLean';
const playHeight = (style) => (isFront(style) ? 96 : 80);
const ENTRY_DP = 96;
const BUDDY_DP = 150;
/** Toy blocks: a square picture, the block standing on a soft shadow near the bottom. */
const BLOCK_DP = 150;
const TONES = ['coral', 'sky', 'sun', 'mint', 'plum'];
/** The letter colour on each block (only for the preview; the app has its own copy). */
const BLOCK_INK = { coral: '#D9483A', sky: '#2C7FAD', sun: '#B86E00', mint: '#2F8F4E', plum: '#7A4FC4' };

const tmp = mkdtempSync(path.join(tmpdir(), 'tt-ui-'));
console.log('Bundling…');
// The buddy figures come from the app's source; make them use this tool's three.js (one copy only).
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.ts'),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), three: path.join(root, 'node_modules/three') } } }),
});
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
const common = { serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions };

let n = 0;
async function still(id, inputProps) {
  const composition = await selectComposition({ ...common, id, inputProps });
  const file = path.join(tmp, `u-${n++}.png`);
  await renderStill({ ...common, composition, output: file, inputProps, imageFormat: 'png' });
  return file;
}

/** The box around everything not see-through, for one or more same-sized pictures. */
async function bbox(files, pad) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1, W = 0, H = 0;
  for (const f of files) {
    const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    W = info.width;
    H = info.height;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (data[(y * W + x) * 4 + 3] > 6) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
  }
  const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
  return { left, top, width: Math.min(W, x1 + pad + 1) - left, height: Math.min(H, y1 + pad + 1) - top };
}

/** Crops to `box`, then fits the picture centred (bottom-aligned when `bottom`) into a w × h canvas. */
async function fit(file, box, w, h, bottom = false) {
  const scaled = await sharp(file).extract(box).resize(w, h, { fit: 'inside', kernel: 'lanczos3' }).png().toBuffer({ resolveWithObject: true });
  const left = Math.round((w - scaled.info.width) / 2);
  const top = bottom ? h - scaled.info.height : Math.round((h - scaled.info.height) / 2);
  return sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: scaled.data, left, top }])
    .png()
    .toBuffer();
}

/** Grows the see-through mask by `r` pixels (a round brush), softened by a hair. */
function dilate(alpha, w, h, r) {
  const out = new Uint8Array(w * h);
  const offs = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) offs.push([dx, dy]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (const [dx, dy] of offs) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const a = alpha[yy * w + xx];
        if (a > m) {
          m = a;
          if (m === 255) break;
        }
      }
      out[y * w + x] = m;
    }
  return out;
}

/** A white outline with a thin ink edge round the outside, so the picture stands out from any trees. */
async function outline(png, whitePx, inkPx) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = data[i * 4 + 3] > 40 ? 255 : 0;
  const layer = async (mask, rgb) => {
    const buf = Buffer.alloc(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      buf[i * 4] = rgb[0];
      buf[i * 4 + 1] = rgb[1];
      buf[i * 4 + 2] = rgb[2];
      buf[i * 4 + 3] = mask[i];
    }
    return sharp(buf, { raw: { width: w, height: h, channels: 4 } }).blur(0.6).png().toBuffer();
  };
  const white = await layer(dilate(alpha, w, h, whitePx), [255, 255, 255]);
  const ink = await layer(dilate(alpha, w, h, whitePx + inkPx), INK);
  return sharp(ink).composite([{ input: white }, { input: png }]).png().toBuffer();
}

/** A soft dark ellipse for the play button's shadow on the ground. */
async function shadow(w, h) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w * 0.36}" ry="${h * 0.26}" fill="rgb(43,45,66)" fill-opacity="0.34"/></svg>`;
  return sharp(Buffer.from(svg)).blur(Math.max(1, h * 0.12)).png().toBuffer();
}

async function writeScaled(png, dir, name, wDp, hDp) {
  mkdirSync(dir, { recursive: true });
  for (const [suffix, k] of [['', 1], ['@2x', 2], ['@3x', 3]])
    await sharp(png).resize(wDp * k, hDp * k, { kernel: 'lanczos3' }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(path.join(dir, `${name}${suffix}.webp`));
}

async function playButton(style) {
  const file = await still('PlayButton', { style });
  return fit(file, await bbox([file], 4), PLAY_DP * 3, playHeight(style) * 3, true);
}

/** The buddy's head pictures (every pose in the same crop), S x S, resting on the bottom edge. */
async function buddyHeads(kind, S) {
  const files = [];
  for (const pose of POSES) files.push(await still('BuddyPose', { kind, pose, head: true }));
  const box = await bbox(files, 6);
  return Promise.all(files.map((f) => fit(f, box, S, S, true)));
}

async function storyEntry(kind) {
  const file = await still('StoryEntry', { kind });
  const fitted = await fit(file, await bbox([file], 4), ENTRY_DP * 3 - 30, ENTRY_DP * 3 - 30);
  // room round the edge for the outline
  const padded = await sharp(fitted).extend({ top: 15, bottom: 15, left: 15, right: 15, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return outline(padded, 10, 4);
}

/** A forest-coloured backdrop with a few round trees, to judge how a piece stands out. */
function forest(w, h) {
  let trees = '';
  for (let i = 0; i < 9; i++) {
    const x = (i * 97) % w, y = 30 + ((i * 53) % (h - 60));
    trees += `<circle cx="${x}" cy="${y}" r="${46 + (i % 3) * 12}" fill="${i % 2 ? '#5DAE63' : '#7BC47A'}"/>`;
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#A8D98A"/>${trees}<path d="M0 ${h * 0.8} C${w * 0.3} ${h * 0.7} ${w * 0.6} ${h * 0.95} ${w} ${h * 0.82}" stroke="#EBD9B0" stroke-width="46" fill="none"/></svg>`);
}

/** Where the block's front face is, in the render's pixels (from the magenta mask render). */
async function faceBox(style) {
  const file = await still('ToyBlock', { tone: 'coral', style, mask: true });
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      if (data[i + 3] > 200 && data[i] > 200 && data[i + 1] < 70 && data[i + 2] > 200) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  return { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

/**
 * Every tone of one block style as S x S pictures (S = 3x), each standing on a soft shadow, and the
 * front face as fractions of the picture (the same for every tone).
 */
async function blockSet(style) {
  const S = BLOCK_DP * 3;
  const files = {};
  for (const tone of TONES) files[tone] = await still('ToyBlock', { tone, style, mask: false });
  const box = await bbox(Object.values(files), 2);
  const face = await faceBox(style);
  const scale = Math.min((S * 0.88) / box.width, (S * 0.84) / box.height);
  const w = Math.round(box.width * scale), h = Math.round(box.height * scale);
  const left = Math.round((S - w) / 2), top = Math.round(S * 0.9 - h);
  const shadowW = Math.round(w * 1.04), shadowH = Math.round(S * 0.16);
  const ground = await shadow(shadowW, shadowH);
  const pics = {};
  for (const tone of TONES) {
    const scaled = await sharp(files[tone]).extract(box).resize(w, h, { kernel: 'lanczos3' }).png().toBuffer();
    pics[tone] = await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([
        { input: ground, left: Math.round((S - shadowW) / 2), top: Math.min(S - shadowH, Math.round(S * 0.9 - shadowH * 0.62)) },
        { input: scaled, left, top },
      ])
      .png()
      .toBuffer();
  }
  const fx = (x) => +(((x - box.left) * scale + left) / S).toFixed(4);
  const fy = (y) => +(((y - box.top) * scale + top) / S).toFixed(4);
  return { pics, face: { left: fx(face.x0), top: fy(face.y0), width: +(fx(face.x1) - fx(face.x0)).toFixed(4), height: +(fy(face.y1) - fy(face.y0)).toFixed(4) } };
}

/** The preview's letter on the front face (the app draws it in its own font). */
function glyphSvg(S, face, text, colour) {
  const fs = face.height * S * (text.length > 1 ? 0.62 : 0.8);
  const cx = (face.left + face.width / 2) * S, cy = (face.top + face.height / 2) * S + fs * 0.35;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><text x="${cx}" y="${cy}" text-anchor="middle" font-family="Nunito, Arial Rounded MT Bold, Arial Black, Arial" font-weight="900" font-size="${fs}" fill="${colour}">${text}</text></svg>`);
}

if (frontPreview) {
  mkdirSync(path.join(root, 'out'), { recursive: true });
  // the standing play buttons (two leans) and a few buddy heads, at 3x, on the forest
  const cell = 330;
  const comps = [];
  const styles = ['front', 'frontLean'];
  for (let i = 0; i < styles.length; i++) {
    comps.push({ input: await shadow(PLAY_DP * 3, 72), left: i * cell + 20, top: 20 + 96 * 3 - 30 });
    comps.push({ input: await playButton(styles[i]), left: i * cell + 20, top: 10 });
  }
  const kinds = ['bunny', 'lion', 'panda', 'owl'];
  for (let i = 0; i < kinds.length; i++) {
    const [idle] = await buddyHeads(kinds[i], 300);
    comps.push({ input: idle, left: (i % 2) * cell + 15, top: cell + Math.floor(i / 2) * cell + 15 });
  }
  await sharp(forest(cell * 2, cell * 3)).composite(comps).png().toFile(path.join(root, 'out', 'ui-front.png'));
  console.log(`  ${path.join(root, 'out', 'ui-front.png')}`);
} else if (blockPreview) {
  mkdirSync(path.join(root, 'out'), { recursive: true });
  const S = BLOCK_DP * 3;
  const comps = [];
  const glyphs = ['A', 'b', '3', '7', '12'];
  let row = 0;
  for (const style of ['classic', 'candy']) {
    const { pics, face } = await blockSet(style);
    TONES.forEach((tone, i) => {
      comps.push({ input: pics[tone], left: i * S, top: row * S });
      comps.push({ input: glyphSvg(S, face, glyphs[i], style === 'classic' ? BLOCK_INK[tone] : '#FFFFFF'), left: i * S, top: row * S });
    });
    console.log(`  ${style}: face ${JSON.stringify(face)}`);
    row++;
  }
  await sharp({ create: { width: S * 5, height: S * 2, channels: 4, background: '#FFFBF2' } }).composite(comps).png().toFile(path.join(root, 'out', 'ui-blocks.png'));
  console.log(`  ${path.join(root, 'out', 'ui-blocks.png')}`);
} else if (blocks) {
  const { pics, face } = await blockSet(blocks);
  const dir = path.join(repo, 'apps/mobile/assets/blocks');
  for (const tone of TONES) await writeScaled(pics[tone], dir, `block_${tone}`, BLOCK_DP, BLOCK_DP);
  const lines = [
    '// Written by tools/story-videos/scripts/render-ui.mjs --blocks. Do not edit.',
    `// Blank 3D toy blocks (${blocks} style), ${BLOCK_DP} dp square, standing on a soft shadow.`,
    'type Asset = number;',
    '',
    `export type BlockTone = ${TONES.map((t) => `'${t}'`).join(' | ')};`,
    `export const BLOCK_TONES: readonly BlockTone[] = [${TONES.map((t) => `'${t}'`).join(', ')}];`,
    'export const BLOCK_ART: Record<BlockTone, Asset> = {',
    ...TONES.map((t) => `  ${t}: require('../../../assets/blocks/block_${t}.webp'),`),
    '};',
    '',
    '/** The front face, where the letter goes, as fractions of the picture. */',
    `export const BLOCK_FACE = ${JSON.stringify(face).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')};`,
    `export const BLOCK_STYLE = '${blocks}';`,
  ];
  const listFile = path.join(repo, 'apps/mobile/src/features/ui3d/blocks.generated.ts');
  writeFileSync(listFile, lines.join('\n') + '\n');
  console.log(`blocks: ${blocks}, face ${JSON.stringify(face)}; wrote ${listFile}`);
} else if (preview) {
  mkdirSync(path.join(root, 'out'), { recursive: true });
  // play buttons and Stories entries, at 3x, on the forest
  const cell = 340;
  const pieces = [];
  for (const style of ['gumdrop', 'jelly']) {
    const btn = await playButton(style);
    pieces.push(sharp(await shadow(PLAY_DP * 3, 72)).png().toBuffer().then((s) => ({ btn, s })));
  }
  const plays = await Promise.all(pieces);
  const entries = [await storyEntry('tree'), await storyEntry('balloon')];
  const comps = [];
  plays.forEach(({ btn, s }, i) => {
    comps.push({ input: s, left: i * cell + 26, top: 36 + 80 * 3 - 40 });
    comps.push({ input: btn, left: i * cell + 26, top: 20 });
  });
  entries.forEach((e, i) => comps.push({ input: e, left: i * cell + 26, top: cell + 20 }));
  await sharp(forest(cell * 2, cell * 2)).composite(comps).png().toFile(path.join(root, 'out', 'ui-options.png'));
  console.log(`  ${path.join(root, 'out', 'ui-options.png')}`);
  // buddy poses: one row per buddy
  const kinds = flag('--kinds')?.split(',') ?? KINDS;
  const rows = [];
  for (const kind of kinds) {
    const files = [];
    for (const pose of POSES) files.push(await still('BuddyPose', { kind, pose }));
    const box = await bbox(files, 6);
    rows.push(await Promise.all(files.map((f) => fit(f, box, 240, 240, true))));
    console.log(`  ${kind}`);
  }
  await sharp({ create: { width: 240 * 4, height: 240 * rows.length, channels: 4, background: '#FFF4E2' } })
    .composite(rows.flatMap((r, y) => r.map((input, x) => ({ input, left: x * 240, top: y * 240 }))))
    .png()
    .toFile(path.join(root, 'out', 'ui-buddies.png'));
  console.log(`  ${path.join(root, 'out', 'ui-buddies.png')}`);
} else {
  const dir = path.join(repo, 'apps/mobile/assets/ui');
  const lines = [];
  if (play) {
    await writeScaled(await playButton(play), dir, 'play_button', PLAY_DP, playHeight(play));
    await writeScaled(await shadow(PLAY_DP * 3, 72), dir, 'play_shadow', PLAY_DP, 24);
    console.log(`play button: ${play}`);
  }
  if (entry) {
    await writeScaled(await storyEntry(entry), dir, 'story_entry', ENTRY_DP, ENTRY_DP);
    console.log(`Stories entry: ${entry}`);
  }
  if (buddies) {
    for (const kind of KINDS) {
      const pics = await buddyHeads(kind, BUDDY_DP * 3);
      for (let i = 0; i < POSES.length; i++) await writeScaled(pics[i], path.join(dir, 'buddy'), `${kind}_${POSES[i]}`, BUDDY_DP, BUDDY_DP);
      console.log(`  buddy head ${kind}`);
    }
  }
  // The list always names everything in assets/ui, so a partial run keeps the rest.
  const req = (f) => `require('../../../assets/ui/${f}.webp')`;
  lines.push('// Written by tools/story-videos/scripts/render-ui.mjs. Do not edit.');
  lines.push('// A bundled picture (what require() gives in React Native).');
  lines.push('type Asset = number;');
  lines.push('');
  // The play button's size comes from the picture on disk, so a run without --play keeps it.
  const playMeta = await sharp(path.join(dir, 'play_button.webp')).metadata();
  lines.push(`/** The 3D play button (${playMeta.width} x ${playMeta.height} dp, resting on its bottom edge) and its soft shadow (${PLAY_DP} x 24 dp). */`);
  lines.push(`export const PLAY_ART: { button: Asset; shadow: Asset } = { button: ${req('play_button')}, shadow: ${req('play_shadow')} };`);
  lines.push(`export const PLAY_SIZE = { width: ${playMeta.width}, height: ${playMeta.height} };`);
  lines.push('');
  lines.push(`/** The trail's Stories and Rhymes entry (${ENTRY_DP} dp square, outlined). */`);
  lines.push(`export const STORY_ENTRY_ART: Asset = ${req('story_entry')};`);
  lines.push('');
  lines.push(`export type BuddyPose = ${POSES.map((p) => `'${p}'`).join(' | ')};`);
  lines.push(`/** Each buddy's head in 3D (${BUDDY_DP} dp square, resting on the bottom edge): eyes open, and a blink. */`);
  lines.push('export const BUDDY_ART: Record<string, Record<BuddyPose, Asset>> = {');
  for (const kind of KINDS) lines.push(`  ${kind}: { ${POSES.map((p) => `${p}: ${req(`buddy/${kind}_${p}`)}`).join(', ')} },`);
  lines.push('};');
  const listFile = path.join(repo, 'apps/mobile/src/features/ui3d/art.generated.ts');
  mkdirSync(path.dirname(listFile), { recursive: true });
  writeFileSync(listFile, lines.join('\n') + '\n');
  console.log(`wrote ${listFile}`);
}
await browser.close({ silent: true });
