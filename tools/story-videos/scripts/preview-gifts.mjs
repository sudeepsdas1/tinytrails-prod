// Renders a few gifts as they appear on the shelf, side by side, for checking a model change.
// Writes out/gift-preview.png and nothing else (the app's art is written by render-gifts.mjs).
// Usage: node scripts/preview-gifts.mjs xylophone,aeroplane [--px 360]
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const ids = (args.find((a) => !a.startsWith('--')) ?? 'ball').split(',');
const pxAt = args.indexOf('--px');
const px = pxAt >= 0 ? Number(args[pxAt + 1]) : 360;
const browserExecutable = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

const tmp = mkdtempSync(path.join(tmpdir(), 'tt-preview-'));
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
const common = { serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions };

const files = [];
for (const id of ids) {
  const inputProps = { id, shadow: true };
  const base = await selectComposition({ ...common, id: 'GiftStill', inputProps });
  const file = path.join(tmp, `${id}.png`);
  await renderStill({ ...common, composition: { ...base, width: px, height: px }, output: file, inputProps, imageFormat: 'png' });
  files.push(file);
  console.log('rendered', id);
}
await browser.close({ silent: true });

const cols = Math.min(files.length, 4);
const rows = Math.ceil(files.length / cols);
mkdirSync(path.join(root, 'out'), { recursive: true });
await sharp({ create: { width: cols * px, height: rows * px, channels: 4, background: '#FFF6E5' } })
  .composite(files.map((f, i) => ({ input: f, left: (i % cols) * px, top: Math.floor(i / cols) * px })))
  .png()
  .toFile(path.join(root, 'out/gift-preview.png'));
rmSync(tmp, { recursive: true, force: true });
console.log('wrote out/gift-preview.png');
