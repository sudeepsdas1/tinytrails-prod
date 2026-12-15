import { listArt } from './shared';
import { CATEGORIES } from './shared';

const INK = '#2B2D42';
const BASE = [
  '#FFC93C',
  '#5BC0EB',
  '#7BD389',
  '#FF6B6B',
  '#FF9F1C',
  '#9B5DE5',
  '#F15BB5',
  '#A9714B',
  '#9AA0A6',
  '#FFF8E7',
  INK,
  '#FFFFFF',
  '#F6D3B3',
  '#E0A982',
  '#B9764E',
  '#8A5232',
  '#5C3A21',
];
// One darker shade per base colour for flat shadows (ART_STYLE.md: "same hue, darker").
const SHADES = [
  '#E6A800',
  '#3A9BC9',
  '#55B368',
  '#D94F4F',
  '#D98400',
  '#7A3FC2',
  '#CC3F93',
  '#7F5233',
  '#7B8087',
  '#EBDFC0',
  '#D9B08C',
  '#BE8A62',
  '#8F5A38',
  '#6B3E22',
  '#3F2814',
];
const ALLOWED = new Set([...BASE, ...SHADES].map((c) => c.toUpperCase()));
const MAX_BYTES = 12 * 1024;

let problems = 0;
const files = listArt();
for (const f of files) {
  const errs: string[] = [];
  const x = f.xml;
  if (!(CATEGORIES as readonly string[]).includes(f.category))
    errs.push(`unknown category ${f.category}`);
  if (!/viewBox="0 0 512 512"/.test(x)) errs.push('viewBox must be "0 0 512 512"');
  if (/<svg[^>]*\s(width|height)=/.test(x)) errs.push('svg must not have width/height');
  if (/<text|<image|<foreignObject|<script|<style|href=|xlink:/i.test(x))
    errs.push('forbidden element or reference');
  if (/Gradient|<filter|<mask/i.test(x)) errs.push('gradients, filters and masks are not allowed');
  if (Buffer.byteLength(x) > MAX_BYTES) errs.push(`over 12 KB (${Buffer.byteLength(x)} bytes)`);
  // eslint-disable-next-line no-misleading-character-class
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(x)) errs.push('emoji found');
  for (const m of x.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    if (!ALLOWED.has(m[0].toUpperCase())) errs.push(`colour ${m[0]} is not in the palette`);
  }
  if (/\b(?:fill|stroke)="(?!#|none|currentColor)[a-z]/i.test(x))
    errs.push('named colours are not allowed');
  if (/\d\.\d/.test(x.replace(/transform="[^"]*"/g, '')))
    errs.push('coordinates must be whole numbers');
  if (errs.length) {
    problems += errs.length;
    console.log(`${f.file}`);
    for (const e of [...new Set(errs)]) console.log(`  - ${e}`);
  }
}
console.log(`${files.length} files checked, ${problems} problems`);
process.exit(problems ? 1 : 0);
