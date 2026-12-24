// The game stage behind every activity: a sky strip with far trees at the top, a meadow strip with
// bushes at the bottom, and the front grass as its own strip so it can sway. Only the parts that
// show around the game board are pictures; the middle (behind the board) is a plain colour, because
// big pictures redrawn on every animated frame were slow on low-end phones.
// Hand-written SVG, rasterised with sharp to WebP in apps/mobile/assets/stage.
// Usage: node scripts/render-stage.mjs [--preview]   (--preview also writes out/stage-preview.png)
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../../apps/mobile/assets/stage');
const preview = process.argv.includes('--preview');
const W = 360;
const H = 780;
const SCALE = 2;

/** A small seeded random, so the picture is the same on every run. */
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A round tree: trunk, a cluster of canopy circles, a highlight on the upper left. */
function tree(x, y, r, canopy, light, trunk) {
  const t = `<rect x="${x - r * 0.12}" y="${y}" width="${r * 0.24}" height="${r * 0.9}" rx="${r * 0.08}" fill="${trunk}"/>`;
  const blobs = [
    [0, -r * 0.35, r],
    [-r * 0.62, r * 0.05, r * 0.7],
    [r * 0.62, r * 0.05, r * 0.72],
    [0, r * 0.2, r * 0.8],
  ]
    .map(([dx, dy, rr]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${rr}" fill="${canopy}"/>`)
    .join('');
  const hi = `<circle cx="${x - r * 0.3}" cy="${y - r * 0.6}" r="${r * 0.38}" fill="${light}"/>`;
  return t + blobs + hi;
}

/** A pine tree in soft layers. */
function pine(x, y, h, fill, light) {
  const w = h * 0.55;
  let s = `<rect x="${x - h * 0.04}" y="${y - h * 0.12}" width="${h * 0.08}" height="${h * 0.16}" rx="2" fill="#B9A58F"/>`;
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.26;
    const ww = w * (0.6 + i * 0.22);
    s += `<path d="M${x} ${top} Q${x + ww * 0.15} ${top + h * 0.2} ${x + ww / 2} ${top + h * 0.42} Q${x} ${top + h * 0.47} ${x - ww / 2} ${top + h * 0.42} Q${x - ww * 0.15} ${top + h * 0.2} ${x} ${top}Z" fill="${fill}"/>`;
  }
  s += `<path d="M${x - 2} ${y - h + 8} Q${x - w * 0.12} ${y - h * 0.75} ${x - w * 0.22} ${y - h * 0.6}" stroke="${light}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  return s;
}

function bush(x, y, r, fill, light) {
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 0.9}" fill="${fill}"/>` +
    `<circle cx="${x - r * 0.6}" cy="${y - r * 0.35}" r="${r * 0.75}" fill="${fill}"/>` +
    `<circle cx="${x + r * 0.55}" cy="${y - r * 0.3}" r="${r * 0.8}" fill="${fill}"/>` +
    `<circle cx="${x - r * 0.5}" cy="${y - r * 0.6}" r="${r * 0.3}" fill="${light}"/>`
  );
}

function cloud(x, y, s) {
  return `<g opacity="0.92" fill="#FFFFFF"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${13 * s}"/><circle cx="${x - 12 * s}" cy="${y - 8 * s}" r="${13 * s}"/><circle cx="${x + 9 * s}" cy="${y - 12 * s}" r="${17 * s}"/></g>`;
}

function flower(x, y, r, petal, centre) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${r * 0.75}" fill="${petal}"/>`;
  }
  return s + `<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="${centre}"/>`;
}

/** The top strip: sky, sun, clouds and a pale row of far trees along its bottom edge (360 × 250). */
const TOP_H = 250;
function top() {
  const r = rng(7);
  let far = '';
  for (let x = -10; x < W + 20; x += 24 + r() * 12) {
    const y = 214 + r() * 18;
    far += r() < 0.35 ? pine(x, y + 34, 62 + r() * 26, '#A9D7C0', '#C3E6D3') : tree(x, y, 17 + r() * 8, '#ADDBC0', '#C6E9D4', '#C2B6A4');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${TOP_H}" width="${W * SCALE}" height="${TOP_H * SCALE}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#BDE7FF"/><stop offset="1" stop-color="#E3F6F1"/>
  </linearGradient>
  <radialGradient id="sun" cx="0.85" cy="0.12" r="0.6">
    <stop offset="0" stop-color="#FFF6CF"/><stop offset="1" stop-color="#FFF6CF" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="${W}" height="${TOP_H}" fill="url(#sky)"/>
<rect width="${W}" height="${TOP_H}" fill="url(#sun)"/>
${cloud(70, 92, 1)}${cloud(272, 128, 0.8)}${cloud(190, 52, 0.6)}
<path d="M0 222 C60 206 120 214 180 220 C240 226 300 208 360 214 L360 ${TOP_H} L0 ${TOP_H}Z" fill="${MID}"/>
${far}
<rect y="${TOP_H - 8}" width="${W}" height="8" fill="${MID}"/>
</svg>`;
}

/** The colour between the strips, behind the board (only its edges show). */
const MID = '#C4E7C9';

/** The bottom strip: bushes along its top edge, then the meadow with flowers and the path (360 × 170). */
const BOTTOM_H = 170;
function bottom() {
  const r = rng(9);
  let bushes = '';
  for (let x = -20; x < W + 30; x += 40 + r() * 18) bushes += bush(x, 30 + r() * 8, 18 + r() * 6, '#8CCF8E', '#A6DCA3');
  let flowers = '';
  const petals = ['#FFFFFF', '#FFD1E3', '#FFF1A8', '#D9CCFF'];
  for (let i = 0; i < 30; i++) flowers += flower(r() * W, 60 + r() * 105, 2.2 + r() * 1.8, petals[i % petals.length], '#FFC93C');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${BOTTOM_H}" width="${W * SCALE}" height="${BOTTOM_H * SCALE}">
<defs>
  <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#C8EAA5"/><stop offset="1" stop-color="#A3D883"/>
  </linearGradient>
</defs>
<rect width="${W}" height="${BOTTOM_H}" fill="${MID}"/>
${bushes}
<path d="M0 44 C70 34 140 42 200 40 C260 38 310 30 360 34 L360 ${BOTTOM_H} L0 ${BOTTOM_H}Z" fill="url(#meadow)"/>
<path d="M150 ${BOTTOM_H} C160 140 196 110 188 80 C182 62 196 50 206 42" stroke="#EBD3A0" stroke-width="26" stroke-linecap="round" fill="none" opacity="0.8"/>
<path d="M150 ${BOTTOM_H} C160 140 196 110 188 80 C182 62 196 50 206 42" stroke="#F4E2B8" stroke-width="17" stroke-linecap="round" fill="none" opacity="0.9"/>
${flowers}
</svg>`;
}

const FRONT_H = 110;

function front() {
  const r = rng(11);
  let blades = '';
  const greens = ['#5DB463', '#6CC070', '#4FA857', '#7ACB78'];
  // taller at the two sides, low in the middle (the back button and the board sit there)
  for (let i = 0; i < 120; i++) {
    const x = r() * W;
    const side = Math.min(x, W - x) / (W / 2);
    const h = (1 - side) * 90 + 22 + r() * 22;
    const lean = (r() - 0.5) * 18;
    const w = 5 + r() * 4;
    blades += `<path d="M${(x - w).toFixed(1)} ${FRONT_H} Q${(x + lean * 0.4).toFixed(1)} ${(FRONT_H - h * 0.6).toFixed(1)} ${(x + lean).toFixed(1)} ${(FRONT_H - h).toFixed(1)} Q${(x + lean * 0.2 + w * 0.3).toFixed(1)} ${(FRONT_H - h * 0.5).toFixed(1)} ${(x + w).toFixed(1)} ${FRONT_H}Z" fill="${greens[i % greens.length]}"/>`;
  }
  let flowers = '';
  const tall = [
    [14, 62, '#FFFFFF'],
    [40, 80, '#FF8FB1'],
    [326, 70, '#FFE066'],
    [348, 92, '#FFFFFF'],
    [300, 100, '#B9A5F5'],
    [66, 104, '#FFE066'],
  ];
  for (const [x, top, c] of tall) {
    flowers += `<path d="M${x} ${FRONT_H} Q${x + 3} ${(FRONT_H + top) / 2} ${x} ${top}" stroke="#4FA857" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    flowers += flower(x, top, 5.5, c, '#FFB627');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${FRONT_H}" width="${W * SCALE}" height="${FRONT_H * SCALE}">${blades}${flowers}</svg>`;
}

mkdirSync(out, { recursive: true });
const topSvg = Buffer.from(top());
const bottomSvg = Buffer.from(bottom());
const frontSvg = Buffer.from(front());
await sharp(topSvg).webp({ quality: 82, effort: 6 }).toFile(path.join(out, 'top.webp'));
await sharp(bottomSvg).webp({ quality: 82, effort: 6 }).toFile(path.join(out, 'bottom.webp'));
await sharp(frontSvg).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(path.join(out, 'front.webp'));
console.log(`wrote top.webp, bottom.webp and front.webp to ${out} (middle colour ${MID})`);

if (preview) {
  // the strips as the app lays them out on a 360 x 780 screen, with a stand-in board
  const px = (n) => Math.round(n * SCALE);
  await sharp({ create: { width: px(W), height: px(H), channels: 4, background: MID } })
    .composite([
      { input: await sharp(topSvg).png().toBuffer(), top: 0, left: 0 },
      { input: await sharp(bottomSvg).png().toBuffer(), top: px(H - BOTTOM_H), left: 0 },
      { input: await sharp(frontSvg).png().toBuffer(), top: px(H - FRONT_H), left: 0 },
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px(W)}" height="${px(H)}"><rect x="${px(12)}" y="${px(84)}" width="${px(W - 24)}" height="${px(26)}" rx="${px(12)}" fill="#FFFFFF"/><rect x="${px(14)}" y="${px(196)}" width="${px(W - 28)}" height="${px(470)}" rx="${px(28)}" fill="#FFFBF2" stroke="#E3A65F" stroke-width="${px(6)}"/><rect x="${px(14)}" y="${px(100)}" width="${px(W - 28)}" height="${px(86)}" rx="${px(24)}" fill="#FFFFFF"/></svg>`), top: 0, left: 0 },
    ])
    .png()
    .toFile(path.resolve(here, '../out/stage-preview.png'));
  console.log('wrote out/stage-preview.png');
}
