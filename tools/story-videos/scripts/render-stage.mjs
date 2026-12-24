// The game stage behind every activity: a soft forest in depth (sky, far trees, middle bushes,
// meadow) as one picture, and the front grass as a separate strip so it can sway on its own.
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

function back() {
  const r = rng(7);
  let far = '';
  // far trees: pale and bluish, a row across the back
  for (let x = -10; x < W + 20; x += 26 + r() * 14) {
    const y = 268 + r() * 26;
    far += r() < 0.35 ? pine(x, y + 30, 70 + r() * 30, '#A9D7C0', '#C3E6D3') : tree(x, y, 20 + r() * 9, '#ADDBC0', '#C6E9D4', '#C2B6A4');
  }
  let mid = '';
  // middle bushes and trees: richer greens
  for (let x = -20; x < W + 30; x += 44 + r() * 20) mid += bush(x, 452 + r() * 18, 20 + r() * 8, '#8CCF8E', '#A6DCA3');
  mid += tree(28, 360, 44, '#79C47E', '#95D493', '#A9714B');
  mid += tree(338, 372, 40, '#79C47E', '#95D493', '#A9714B');
  mid += pine(70, 470, 120, '#6DBB7A', '#8ED19A');
  mid += pine(300, 480, 110, '#6DBB7A', '#8ED19A');
  let flowers = '';
  const petals = ['#FFFFFF', '#FFD1E3', '#FFF1A8', '#D9CCFF'];
  for (let i = 0; i < 46; i++) {
    const x = r() * W;
    const y = 540 + r() * 230;
    flowers += flower(x, y, 2.2 + r() * 1.8, petals[i % petals.length], '#FFC93C');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * SCALE}" height="${H * SCALE}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#BDE7FF"/><stop offset="0.38" stop-color="#E3F6F1"/><stop offset="1" stop-color="#E3F6F1"/>
  </linearGradient>
  <radialGradient id="sun" cx="0.85" cy="0.06" r="0.42">
    <stop offset="0" stop-color="#FFF6CF"/><stop offset="1" stop-color="#FFF6CF" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#C8EAA5"/><stop offset="1" stop-color="#A3D883"/>
  </linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect width="${W}" height="${H}" fill="url(#sun)"/>
${cloud(70, 92, 1)}${cloud(268, 150, 0.8)}${cloud(190, 58, 0.6)}
<path d="M0 300 C60 276 120 286 180 296 C240 306 300 280 360 290 L360 ${H} L0 ${H}Z" fill="#CBEAD7"/>
${far}
<path d="M0 410 C80 384 160 402 220 396 C280 390 320 376 360 386 L360 ${H} L0 ${H}Z" fill="#B6E19F"/>
${mid}
<path d="M0 500 C70 486 140 496 200 492 C260 488 310 478 360 484 L360 ${H} L0 ${H}Z" fill="url(#meadow)"/>
<path d="M150 ${H} C160 700 210 660 190 600 C178 560 200 530 214 506" stroke="#EBD3A0" stroke-width="30" stroke-linecap="round" fill="none" opacity="0.8"/>
<path d="M150 ${H} C160 700 210 660 190 600 C178 560 200 530 214 506" stroke="#F4E2B8" stroke-width="20" stroke-linecap="round" fill="none" opacity="0.9"/>
${flowers}
</svg>`;
}

const FRONT_H = 140;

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
const backSvg = Buffer.from(back());
const frontSvg = Buffer.from(front());
await sharp(backSvg).webp({ quality: 82, effort: 6 }).toFile(path.join(out, 'forest.webp'));
await sharp(frontSvg).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(path.join(out, 'front.webp'));
console.log('wrote forest.webp and front.webp to', out);

if (preview) {
  const backPng = await sharp(backSvg).png().toBuffer();
  const frontPng = await sharp(frontSvg).png().toBuffer();
  const hand = await sharp(path.resolve(here, '../../../packages/art/art/ui/hand_point.svg'), { density: 72 }).resize(160, 160).png().toBuffer();
  await sharp(backPng)
    .composite([
      { input: frontPng, top: (H - FRONT_H) * SCALE, left: 0 },
      // a stand-in for the board, to judge how much of the forest shows around it
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * SCALE}" height="${H * SCALE}"><rect x="${16 * SCALE}" y="${190 * SCALE}" width="${(W - 32) * SCALE}" height="${470 * SCALE}" rx="${28 * SCALE}" fill="#FFFBF2" fill-opacity="0.86" stroke="#E3A65F" stroke-width="${6 * SCALE}"/><rect x="${16 * SCALE}" y="${80 * SCALE}" width="${(W - 32) * SCALE}" height="${96 * SCALE}" rx="${24 * SCALE}" fill="#FFFFFF"/></svg>`), top: 0, left: 0 },
      { input: hand, top: 400, left: 300 },
    ])
    .png()
    .toFile(path.resolve(here, '../out/stage-preview.png'));
  console.log('wrote out/stage-preview.png');
}
