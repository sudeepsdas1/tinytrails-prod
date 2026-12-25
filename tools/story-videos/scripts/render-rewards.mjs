// Renders the 3D reward art and writes it into the app's assets as WebP:
//   toffee_<colour>.webp (+ @2x, @3x)  stills with a soft shadow, for chips, shelves and icons
//   toffee_spin_<colour>.webp          animated, one full turn, for the toffee flying to the jar
//   jar_<0..9>.webp (+ @2x, @3x)       the glass jar holding 0 to 9 toffees
//   sparkle.webp (+ @2x, @3x)          a golden star for the golden toffee's trail
// Usage: node scripts/render-rewards.mjs [--only toffee|spin|jar|sparkle] [--out <dir>]
// Uses the Chrome already installed on this computer (nothing is downloaded).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = flag('--only');
const out = path.resolve(root, flag('--out') ?? '../../apps/mobile/assets/rewards');
const browserExecutable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

const COLOURS = ['strawberry', 'mango', 'mint', 'gold'];
// Base sizes in dp; @2x and @3x files are written beside each base file.
const TOFFEE_DP = 96;
const GOLD_DP = 200; // the golden toffee is shown large at the end of a day
const JAR_DP = 88;
const JAR_MAX = 9;
const SPARKLE_DP = 28;
const SPIN_PX = { strawberry: 240, mango: 240, mint: 240, gold: 360 };
const SPIN_FRAMES = 24;

mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), 'tt-rewards-'));
const written = [];

console.log('Bundling…');
// One copy of three.js: the buddy figures (src/ui) come from the app's source.
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.ts'),
  webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), three: path.join(root, 'node_modules/three') } } }),
});
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });

async function still(id, inputProps, px) {
  const base = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions });
  const composition = { ...base, width: px, height: px };
  const file = path.join(tmp, `${id}-${Date.now()}.png`);
  await renderStill({ composition, serveUrl, output: file, inputProps, imageFormat: 'png', puppeteerInstance: browser, browserExecutable, chromiumOptions });
  return file;
}

async function writeScaled(png, name, dp) {
  for (const [suffix, scale] of [['', 1], ['@2x', 2], ['@3x', 3]]) {
    const file = path.join(out, `${name}${suffix}.webp`);
    await sharp(png).resize(dp * scale, dp * scale, { kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(file);
    written.push(file);
  }
}

if (!only || only === 'toffee')
  for (const colour of COLOURS) {
    const dp = colour === 'gold' ? GOLD_DP : TOFFEE_DP;
    // rendered at twice the @3x size, then scaled down for smooth edges
    const png = await still('ToffeeStill', { colour, shadow: true }, Math.min(1200, dp * 6));
    await writeScaled(png, `toffee_${colour}`, dp);
    console.log(`toffee_${colour}`);
  }

if (!only || only === 'jar')
  for (let fill = 0; fill <= JAR_MAX; fill++) {
    const png = await still('JarStill', { fill }, JAR_DP * 6);
    await writeScaled(png, `jar_${fill}`, JAR_DP);
    console.log(`jar_${fill}`);
  }

if (!only || only === 'sparkle') {
  const png = await still('SparkleStill', {}, SPARKLE_DP * 6);
  await writeScaled(png, 'sparkle', SPARKLE_DP);
  console.log('sparkle');
}

if (!only || only === 'spin')
  for (const colour of COLOURS) {
    const inputProps = { colour, shadow: false };
    const px = SPIN_PX[colour];
    const base = await selectComposition({ serveUrl, id: 'ToffeeSpin', inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions });
    const composition = { ...base, width: px * 2, height: px * 2, durationInFrames: SPIN_FRAMES };
    const dir = path.join(tmp, `spin-${colour}`);
    mkdirSync(dir, { recursive: true });
    await renderFrames({
      composition, serveUrl, inputProps, outputDir: dir, imageFormat: 'png',
      puppeteerInstance: browser, browserExecutable, chromiumOptions,
      onStart: () => undefined, onFrameUpdate: () => undefined,
    });
    const frames = readdirSync(dir).filter((f) => f.endsWith('.png')).sort().map((f) => path.join(dir, f));
    const scaled = await Promise.all(frames.map((f) => sharp(f).resize(px, px, { kernel: 'lanczos3' }).png().toBuffer()));
    const file = path.join(out, `toffee_spin_${colour}.webp`);
    await sharp(scaled, { join: { animated: true } })
      .webp({ quality: 80, alphaQuality: 85, effort: 6, loop: 0, delay: Array(frames.length).fill(Math.round(1000 / 30)) })
      .toFile(file);
    written.push(file);
    console.log(`toffee_spin_${colour}`);
  }

await browser.close({ silent: true });
rmSync(tmp, { recursive: true, force: true });
let total = 0;
for (const f of written) total += statSync(f).size;
const big = written.filter((f) => statSync(f).size > 300 * 1024);
console.log(`${written.length} files, ${(total / 1024).toFixed(0)} KB in all, written to ${out}`);
for (const f of big) console.log(`  over 300 KB: ${path.basename(f)} ${(statSync(f).size / 1024).toFixed(0)} KB`);
