// Writes the flat lion silhouette used for Android's themed (monochrome) icon and the notification icon.
// The colour icon, its adaptive layers, the splash and the favicon are the 3D lion head over the trail,
// rendered by tools/story-videos (node scripts/render-icon.mjs --write trail).
// Run: pnpm --filter @tinytrails/art icons
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const OUT = join(__dirname, '..', '..', '..', 'apps', 'mobile', 'assets', 'images');
mkdirSync(OUT, { recursive: true });
const lion = readFileSync(join(__dirname, '..', 'art', 'animals', 'buddy_lion.svg'), 'utf-8').replace(/<\?xml[^>]*>/, '').trim();
const solid = (xml: string, color: string) =>
  xml.replace(/fill="#[0-9a-fA-F]{3,8}"/g, `fill="${color}"`).replace(/stroke="#[0-9a-fA-F]{3,8}"/g, `stroke="${color}"`);

/** Places the buddy centred, taking `scale` of the 1024 canvas. */
function canvas(inner: string, scale: number) {
  const size = Math.round(1024 * scale);
  const offset = Math.round((1024 - size) / 2);
  const placed = inner.replace('<svg', `<svg x="${offset}" y="${offset}" width="${size}" height="${size}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${placed}</svg>`;
}

function png(svg: string, name: string) {
  writeFileSync(join(OUT, name), new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render().asPng());
  console.log('wrote', name);
}

png(canvas(solid(lion, '#000000'), 0.6), 'android-icon-monochrome.png'); // Android 13 themed icon; also the notification icon
