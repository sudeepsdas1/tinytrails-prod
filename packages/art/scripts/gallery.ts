import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { listArt } from './shared';

const root = join(__dirname, '..');
const outDir = join(root, 'gallery');
const pngDir = join(outDir, 'png');
mkdirSync(pngDir, { recursive: true });
const files = listArt();

const INK = '#2B2D42';
const sil = (xml: string) =>
  xml
    .replace(/fill="#[0-9a-fA-F]{3,8}"/g, `fill="${INK}"`)
    .replace(/stroke="#[0-9a-fA-F]{3,8}"/g, `stroke="${INK}"`);
const inner = (xml: string) => xml.replace(/<\?xml[^>]*>/, '').trim();

// ---- HTML gallery (open in any browser) ----
const byCat = new Map<string, typeof files>();
for (const f of files) byCat.set(f.category, [...(byCat.get(f.category) ?? []), f]);
const cards = (list: typeof files) =>
  list
    .map(
      (f) =>
        `<figure><div class="pair"><div class="img">${inner(f.xml)}</div><div class="img sil">${inner(sil(f.xml))}</div></div><figcaption>${f.slug}</figcaption></figure>`,
    )
    .join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tiny Trails art gallery</title>
<style>body{font-family:system-ui,sans-serif;background:#FFFBF5;color:#2B2D42;margin:0;padding:24px}h1{margin:0 0 4px}h2{margin:32px 0 8px;text-transform:capitalize}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}figure{margin:0;background:#fff;border-radius:16px;padding:10px;box-shadow:0 1px 4px #0002}
.pair{display:flex;gap:8px}.img{width:50%}.img svg{width:100%;height:auto;display:block}figcaption{font-size:13px;text-align:center;margin-top:6px;word-break:break-all}
.sil{background:#FFF8E7;border-radius:10px}</style></head><body><h1>Tiny Trails art gallery</h1><p>${files.length} illustrations. Left: normal. Right: silhouette (shadow games).</p>
${[...byCat.entries()].map(([c, l]) => `<h2>${c} (${l.length})</h2><div class="grid">${cards(l)}</div>`).join('')}</body></html>`;
writeFileSync(join(outDir, 'index.html'), html);

// ---- PNG contact sheets for quick review (normal + silhouette side by side) ----
const COLS = 4;
const CELL = 260;
const PAGE = 24;
for (const [cat, list] of byCat) {
  for (let p = 0; p * PAGE < list.length; p++) {
    const page = list.slice(p * PAGE, (p + 1) * PAGE);
    const rows = Math.ceil(page.length / COLS);
    const w = COLS * CELL * 2 + 20;
    const h = rows * CELL + 20;
    const cells = page
      .map((f, i) => {
        const x = 10 + (i % COLS) * CELL * 2;
        const y = 10 + Math.floor(i / COLS) * CELL;
        const a = inner(f.xml).replace(
          '<svg',
          `<svg x="${x}" y="${y}" width="${CELL - 10}" height="${CELL - 10}"`,
        );
        const b = inner(sil(f.xml)).replace(
          '<svg',
          `<svg x="${x + CELL}" y="${y}" width="${CELL - 10}" height="${CELL - 10}"`,
        );
        return (
          `<rect x="${x - 4}" y="${y - 4}" width="${CELL * 2 - 12}" height="${CELL - 2}" rx="12" fill="#FFFBF5"/>` +
          a +
          b
        );
      })
      .join('');
    const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#E8E2D8"/>${cells}</svg>`;
    const png = new Resvg(sheet, { fitTo: { mode: 'width', value: Math.min(w, 1800) } })
      .render()
      .asPng();
    const name = `${cat}-${p + 1}.png`;
    writeFileSync(join(pngDir, name), png);
    console.log(`${name}: ${page.map((f) => f.slug).join(', ')}`);
  }
}
console.log(`\nOpen ${join(outDir, 'index.html')} in a browser.`);
