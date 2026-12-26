// The app icon: the buddy lion's 3D head (the same figure that walks the trail) over a small scene.
//
//   node scripts/render-icon.mjs --preview        every option next to the current icon, in launcher
//                                                 masks (circle, squircle, rounded square) and at small
//                                                 sizes, on a dark and a light wallpaper (out/icon-options.png)
//   node scripts/render-icon.mjs --write trail    writes the chosen option into apps/mobile/assets/icon-next,
//                                                 where it waits for the next APK build (the app switches to it
//                                                 with apps/mobile/scripts/apply-next-icon.mjs; see there why):
//       icon.png                       1024 square, opaque (iOS, and Android's fallback)
//       android-icon-foreground.png    adaptive icon front layer: the head, inside the 66 dp safe circle
//       android-icon-background.png    adaptive icon back layer: the scene, full bleed
//       splash-icon.png                the head alone, see-through (the splash colour is in app.json)
//       favicon.png                    256 square, for the web build
//       store-icon-512.png             the Play Store listing icon (uploaded by hand in the Play Console)
//   The monochrome (themed) icon and the notification icon stay a flat lion silhouette
//   (pnpm --filter @tinytrails/art icons).
// Uses the Chrome already installed on this computer (nothing is downloaded).
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const repo = path.resolve(root, '../..');
const images = path.join(repo, 'apps/mobile/assets/images');
const staged = path.join(repo, 'apps/mobile/assets/icon-next');
const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const preview = args.includes('--preview');
const write = flag('--write');
const browserExecutable =
  process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chromiumOptions = { gl: 'angle' };

/** An adaptive icon layer is 108 dp; at 10 px per dp: */
const S = 1080;
/** Every launcher shows the middle 72 dp of each layer… */
const VIEW = 720;
/** …and every mask keeps the 66 dp circle in the middle. */
const SAFE_R = 330;

/**
 * The options. `head`: the head's width and where its centre sits (layer pixels). `shadow`: a soft
 * shadow under the chin, as if it stood on the ground.
 */
const OPTIONS = {
  trail: { head: { w: 480, cx: 540, cy: 470 }, shadow: true, scene: trailScene },
  trailBig: { head: { w: 530, cx: 540, cy: 485 }, shadow: true, scene: trailScene },
  sunburst: { head: { w: 500, cx: 540, cy: 530 }, shadow: false, scene: sunburstScene },
};

/** A sunny meadow: blue sky, a soft sun, two hills, round trees, and the sandy trail with its stepping stones coming toward you. */
function trailScene() {
  const tree = (x, y, r, a, b) =>
    `<rect x="${x - r * 0.12}" y="${y}" width="${r * 0.24}" height="${r * 0.9}" rx="${r * 0.1}" fill="#9A6B45"/>` +
    `<circle cx="${x}" cy="${y - r * 0.15}" r="${r}" fill="${a}"/>` +
    `<circle cx="${x - r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.45}" fill="${b}" opacity="0.55"/>`;
  const cloud = (x, y, k) =>
    `<g fill="#FFFFFF" opacity="0.92"><circle cx="${x}" cy="${y}" r="${26 * k}"/><circle cx="${x + 30 * k}" cy="${y - 14 * k}" r="${32 * k}"/><circle cx="${x + 64 * k}" cy="${y}" r="${24 * k}"/><rect x="${x}" y="${y - 4 * k}" width="${64 * k}" height="${28 * k}" rx="${14 * k}"/></g>`;
  // The trail: in from the bottom left, curving right and away over the hill (not under the chin).
  const P = [
    [250, 1110],
    [420, 850],
    [720, 890],
    [860, 700],
  ];
  const at = (t) => {
    const u = 1 - t;
    const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((i) => k.reduce((sum, w, j) => sum + w * P[j][i], 0));
  };
  const width = (t) => 330 * (1 - t) ** 1.25 + 26;
  const left = [],
    right = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const [x, y] = at(t);
    const [x2, y2] = at(Math.min(1, t + 0.01));
    const [x1, y1] = at(Math.max(0, t - 0.01));
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / len,
      ny = (x2 - x1) / len;
    const w = width(t) / 2;
    left.push(`${(x + nx * w).toFixed(1)},${(y + ny * w).toFixed(1)}`);
    right.push(`${(x - nx * w).toFixed(1)},${(y - ny * w).toFixed(1)}`);
  }
  const trail = `<polygon points="${[...left, ...right.reverse()].join(' ')}" fill="url(#path)"/>`;
  // stepping stones along it, smaller into the distance
  const stones = [0.2, 0.42, 0.62, 0.8, 0.92]
    .map((t) => {
      const [x, y] = at(t);
      const rx = width(t) * 0.3,
        ry = rx * 0.36;
      return `<ellipse cx="${x}" cy="${y + ry * 0.4}" rx="${rx}" ry="${ry}" fill="#C9A97A"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#FFF7E8"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5DBDEB"/><stop offset="0.6" stop-color="#BDE9FA"/><stop offset="1" stop-color="#E4F6FD"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFF6C2"/><stop offset="0.4" stop-color="#FFE680"/><stop offset="1" stop-color="#FFE680" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9E59B"/><stop offset="1" stop-color="#93D07B"/></linearGradient>
    <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ED479"/><stop offset="1" stop-color="#58B158"/></linearGradient>
    <linearGradient id="path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E2B4"/><stop offset="1" stop-color="#EBC98E"/></linearGradient>
  </defs>
  <rect width="${S}" height="${S}" fill="url(#sky)"/>
  <circle cx="800" cy="300" r="150" fill="url(#sun)"/>
  ${cloud(205, 300, 1)}${cloud(780, 440, 0.8)}
  <path d="M0 640 C 180 590, 360 600, 540 640 S 900 600, 1080 630 L1080 1080 L0 1080 Z" fill="url(#back)"/>
  ${tree(250, 610, 52, '#5DAE63', '#8FD08A')}${tree(860, 600, 44, '#4E9F58', '#86C985')}
  <path d="M0 700 C 220 660, 400 690, 540 690 S 880 660, 1080 690 L1080 1080 L0 1080 Z" fill="url(#front)"/>
  ${trail}${stones}
</svg>`;
}

/** The play button's blue, with soft sun rays from behind the head. */
function sunburstScene() {
  const cx = 540,
    cy = 530,
    n = 14,
    R = 900;
  let rays = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2,
      a1 = a0 + Math.PI / n;
    rays += `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z" fill="#FFFFFF" opacity="0.13"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <defs><radialGradient id="bg" cx="0.5" cy="0.49" r="0.6"><stop offset="0" stop-color="#8FDBF7"/><stop offset="0.55" stop-color="#5BC0EB"/><stop offset="1" stop-color="#2F95C8"/></radialGradient></defs>
  <rect width="${S}" height="${S}" fill="url(#bg)"/>${rays}
</svg>`;
}

const tmp = mkdtempSync(path.join(tmpdir(), 'tt-icon-'));
console.log('Bundling…');
const serveUrl = await bundle({
  entryPoint: path.join(root, 'src/index.ts'),
  webpackOverride: (c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      alias: { ...(c.resolve?.alias ?? {}), three: path.join(root, 'node_modules/three') },
    },
  }),
});
const browser = await openBrowser('chrome', { browserExecutable, chromiumOptions });
const common = { serveUrl, puppeteerInstance: browser, browserExecutable, chromiumOptions };

/** The lion's head, see-through, cropped to its edges (rendered at twice the composition's size). */
async function lionHead() {
  const inputProps = { kind: 'lion', pose: 'idle', head: true };
  const composition = await selectComposition({ ...common, id: 'BuddyPose', inputProps });
  const file = path.join(tmp, 'lion.png');
  await renderStill({
    ...common,
    composition,
    output: file,
    inputProps,
    imageFormat: 'png',
    scale: 2,
  });
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 6) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return sharp(file)
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .png()
    .toBuffer();
}

const blank = (w, h) =>
  sharp({
    create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  });

/** The front layer: the head at its place, with a soft shadow under the chin. */
async function foreground(head, opt) {
  const scaled = await sharp(head)
    .resize({ width: opt.head.w, kernel: 'lanczos3' })
    .png()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = scaled.info;
  const left = Math.round(opt.head.cx - w / 2),
    top = Math.round(opt.head.cy - h / 2);
  const layers = [];
  if (opt.shadow) {
    const sw = Math.round(w * 0.8),
      sh = 70;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sw}" height="${sh}"><ellipse cx="${sw / 2}" cy="${sh / 2}" rx="${sw * 0.4}" ry="${sh * 0.26}" fill="rgb(43,45,66)" fill-opacity="0.32"/></svg>`;
    layers.push({
      input: await sharp(Buffer.from(svg)).blur(9).png().toBuffer(),
      left: Math.round(opt.head.cx - sw / 2),
      top: top + h - Math.round(sh * 0.62),
    });
  }
  layers.push({ input: scaled.data, left, top });
  const png = await blank(S, S).composite(layers).png().toBuffer();
  // every visible pixel must sit inside the safe circle, or some launchers will cut it off
  const { data } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  let far = 0;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
      if (data[(y * S + x) * 4 + 3] > 40) far = Math.max(far, Math.hypot(x - S / 2, y - S / 2));
  return { png, far: Math.round(far) };
}

async function background(opt) {
  return sharp(Buffer.from(opt.scene())).png().toBuffer();
}

/** What a launcher shows: both layers, the middle 72 dp, at `size` px. */
async function shown(bg, fg, size) {
  const off = (S - VIEW) / 2;
  const full = await sharp(bg)
    .composite([{ input: fg }])
    .png()
    .toBuffer();
  return sharp(full)
    .extract({ left: off, top: off, width: VIEW, height: VIEW })
    .resize(size, size, { kernel: 'lanczos3' })
    .png()
    .toBuffer();
}

/** The current icon's launcher look, from the files on disk (its layers are 1024 px for 108 dp). */
async function currentShown(size) {
  const fg = path.join(images, 'android-icon-foreground.png');
  const cut = Math.round((1024 * 72) / 108),
    off = Math.round((1024 - cut) / 2);
  const full = await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: '#FFF1E3' },
  })
    .composite([{ input: fg }])
    .png()
    .toBuffer();
  return sharp(full)
    .extract({ left: off, top: off, width: cut, height: cut })
    .resize(size, size, { kernel: 'lanczos3' })
    .png()
    .toBuffer();
}

function maskSvg(kind, n) {
  if (kind === 'circle')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`;
  if (kind === 'rounded')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${n * 0.22}"/></svg>`;
  // squircle (superellipse, exponent 4)
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * Math.PI * 2,
      c = Math.cos(t),
      s = Math.sin(t);
    pts.push(
      `${n / 2 + (n / 2) * Math.sign(c) * Math.abs(c) ** 0.5},${n / 2 + (n / 2) * Math.sign(s) * Math.abs(s) ** 0.5}`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><polygon points="${pts.join(' ')}"/></svg>`;
}

async function masked(png, kind) {
  const { width: n } = await sharp(png).metadata();
  return sharp(png)
    .composite([{ input: Buffer.from(maskSvg(kind, n)), blend: 'dest-in' }])
    .png()
    .toBuffer();
}

if (preview) {
  mkdirSync(path.join(root, 'out'), { recursive: true });
  const head = await lionHead();
  const rows = [{ name: 'current', at: currentShown }];
  for (const [name, opt] of Object.entries(OPTIONS)) {
    const bg = await background(opt);
    const { png: fg, far } = await foreground(head, opt);
    console.log(`  ${name}: furthest pixel ${far} px from the middle (safe: ${SAFE_R})`);
    rows.push({ name, at: (size) => shown(bg, fg, size) });
  }
  // per row: circle, squircle, rounded at 192; circle at 96 and 48; on dark, then the same on light
  const cols = [
    ['circle', 192],
    ['squircle', 192],
    ['rounded', 192],
    ['circle', 96],
    ['circle', 48],
  ];
  const cellW = 220,
    rowH = 230,
    half = cellW * cols.length;
  const comps = [];
  for (let r = 0; r < rows.length; r++)
    for (let side = 0; side < 2; side++)
      for (let c = 0; c < cols.length; c++) {
        const [kind, size] = cols[c];
        const pic = await masked(await rows[r].at(size), kind);
        comps.push({
          input: pic,
          left: side * half + c * cellW + Math.round((cellW - size) / 2),
          top: 30 + r * rowH + Math.round((rowH - 30 - size) / 2),
        });
      }
  const labels = rows
    .map(
      (row, r) =>
        `<text x="12" y="${24 + r * rowH}" font-family="Arial" font-size="20" fill="#FFFFFF">${row.name}</text>`,
    )
    .join('');
  const wall = `<svg xmlns="http://www.w3.org/2000/svg" width="${half * 2}" height="${rows.length * rowH + 20}"><rect width="${half}" height="100%" fill="#26324A"/><rect x="${half}" width="${half}" height="100%" fill="#EDE6DC"/>${labels}</svg>`;
  const out = path.join(root, 'out', 'icon-options.png');
  await sharp(Buffer.from(wall)).composite(comps).png().toFile(out);
  console.log(`  ${out}`);
} else if (write) {
  const opt = OPTIONS[write];
  if (!opt) throw new Error(`No option "${write}"; pick one of ${Object.keys(OPTIONS).join(', ')}`);
  const head = await lionHead();
  const bg = await background(opt);
  const { png: fg, far } = await foreground(head, opt);
  if (far > SAFE_R)
    throw new Error(`The head reaches ${far} px from the middle; launchers keep only ${SAFE_R}`);
  mkdirSync(staged, { recursive: true });
  const out = (name) => path.join(staged, name);
  await sharp(fg)
    .resize(1024, 1024, { kernel: 'lanczos3' })
    .png()
    .toFile(out('android-icon-foreground.png'));
  await sharp(bg)
    .resize(1024, 1024, { kernel: 'lanczos3' })
    .png()
    .toFile(out('android-icon-background.png'));
  const square = await shown(bg, fg, 1024);
  await sharp(square).flatten({ background: '#FFFFFF' }).png().toFile(out('icon.png'));
  await sharp(square)
    .resize(512, 512, { kernel: 'lanczos3' })
    .flatten({ background: '#FFFFFF' })
    .png()
    .toFile(out('store-icon-512.png'));
  await sharp(square).resize(256, 256, { kernel: 'lanczos3' }).png().toFile(out('favicon.png'));
  // the splash: the head alone, centred with a little room round it
  const splashHead = await sharp(head)
    .resize(900, 900, { fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer({ resolveWithObject: true });
  await blank(1024, 1024)
    .composite([
      {
        input: splashHead.data,
        left: Math.round((1024 - splashHead.info.width) / 2),
        top: Math.round((1024 - splashHead.info.height) / 2),
      },
    ])
    .png()
    .toFile(out('splash-icon.png'));
  console.log(`icon: ${write} (head reaches ${far} of ${SAFE_R} px); wrote ${staged}`);
} else {
  console.log('Pass --preview, or --write <option>.');
}
await browser.close({ silent: true });
