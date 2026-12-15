// Generates the app icon, Android adaptive icon layers and splash image from the buddy illustration.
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
function canvas(inner: string, scale: number, background?: string) {
  const size = Math.round(1024 * scale);
  const offset = Math.round((1024 - size) / 2);
  const bg = background ? `<rect width="1024" height="1024" fill="${background}"/>` : '';
  const placed = inner.replace('<svg', `<svg x="${offset}" y="${offset}" width="${size}" height="${size}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${bg}${placed}</svg>`;
}

function png(svg: string, name: string) {
  writeFileSync(join(OUT, name), new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render().asPng());
  console.log('wrote', name);
}

png(canvas(lion, 0.82, '#FFF1E3'), 'icon.png'); // iOS and store icon: opaque
png(canvas(lion, 0.6), 'android-icon-foreground.png'); // adaptive: keep inside the 66% safe zone
png(canvas(solid(lion, '#000000'), 0.6), 'android-icon-monochrome.png'); // Android 13 themed icon
png(canvas(lion, 0.9), 'splash-icon.png');
png(canvas(lion, 0.82, '#FFF1E3'), 'favicon.png');
