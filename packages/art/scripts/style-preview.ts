// Contact sheet of pictures flat (left) and with the app's soft 3D look (right), to judge the style.
// Run: pnpm --filter @tinytrails/art exec tsx scripts/style-preview.ts [slug,slug,...]
//      ... style-preview.ts --toys   (the one-colour ball and the car in every paint colour)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { listArt } from './shared';
import { recolour, shade3d } from '../src/style';

const toys = process.argv[2] === '--toys';
const want = toys ? undefined : process.argv[2]?.split(',');
const all = listArt();
const files = want ? want.map((s) => all.find((f) => f.slug === s)).filter((f): f is (typeof all)[number] => !!f) : all.slice(0, 24);
const cell = 220;
const cols = 4;
const rows = Math.ceil(files.length / cols);
const inner = (xml: string) => xml.replace(/<\?xml[^>]*>/, '').trim();
const place = (xml: string, x: number, y: number, s: number) => inner(xml).replace('<svg', `<svg x="${x}" y="${y}" width="${s}" height="${s}"`);

let cells = '';
files.forEach((f, i) => {
  const x = (i % cols) * cell * 2;
  const y = Math.floor(i / cols) * cell;
  cells += `<rect x="${x + 4}" y="${y + 4}" width="${cell * 2 - 8}" height="${cell - 8}" rx="14" fill="#FFFBF2"/>`;
  cells += place(f.xml, x + 10, y + 10, cell - 20);
  // gradient ids must be unique on one sheet
  const shaded = shade3d(f.xml).replace(/s3d/g, `s3d${i}x`);
  cells += place(shaded, x + cell + 10, y + 10, cell - 20);
});
// same paints as the app's Picture (body, darker side)
const PAINT: [string, string][] = [
  ['#FF6B6B', '#D94F4F'], ['#5BC0EB', '#3A9BC9'], ['#FFC93C', '#E6A800'], ['#7BD389', '#4FAF63'],
  ['#9B5DE5', '#7A3FC4'], ['#F15BB5', '#CC3F93'], ['#FF9F1C', '#E07F00'], ['#A9714B', '#82532F'],
  ['#3A3D52', '#23253A'], ['#FFFFFF', '#E3E6EC'], ['#9AA0A6', '#767C84'],
];
let width = cols * cell * 2;
let height = rows * cell;
if (toys) {
  cells = '';
  const toy = (slug: string, row: number) => {
    const f = all.find((a) => a.slug === slug)!;
    PAINT.forEach(([body, side], i) => {
      const xml = shade3d(recolour(f.xml, { '#FF6B6B': body, '#D94F4F': side })).replace(/s3d/g, `s3d${row}x${i}x`);
      cells += `<rect x="${i * cell + 4}" y="${row * cell + 4}" width="${cell - 8}" height="${cell - 8}" rx="14" fill="#FFFBF2"/>`;
      cells += place(xml, i * cell + 10, row * cell + 10, cell - 20);
    });
  };
  toy('ball_plain', 0);
  toy('car', 1);
  width = PAINT.length * cell;
  height = 2 * cell;
}
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#E8E2D8"/>${cells}</svg>`;
const outDir = join(__dirname, '..', 'gallery', 'png');
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'style-preview.png');
writeFileSync(out, new Resvg(sheet, { fitTo: { mode: 'width', value: 1800 } }).render().asPng());
console.log(out);
