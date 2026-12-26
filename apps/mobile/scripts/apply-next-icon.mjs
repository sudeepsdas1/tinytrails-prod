// Switches the app to the icon waiting in assets/icon-next (the 3D lion over the trail).
// Run it from apps/mobile right before the next APK build, then commit:
//   node scripts/apply-next-icon.mjs
//
// Why it waits: the icon files and app.json are part of the runtime fingerprint. Switching them
// changes the runtime version, so updates published afterwards reach only builds made afterwards.
// Kept apart until a build is due, the icon costs no update. Icons can't change by update anyway.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const next = path.join(app, 'assets/icon-next');
const images = path.join(app, 'assets/images');
const FILES = [
  'icon.png',
  'android-icon-foreground.png',
  'android-icon-background.png',
  'splash-icon.png',
  'favicon.png',
  'store-icon-512.png',
];

for (const f of FILES)
  if (!existsSync(path.join(next, f))) throw new Error(`Missing ${f} in ${next}`);

const configFile = path.join(app, 'app.json');
let config = readFileSync(configFile, 'utf8');
const swap = (from, to) => {
  if (!from.test(config)) throw new Error(`app.json: expected ${from}`);
  config = config.replace(from, to);
};
if (!config.includes('android-icon-background.png')) {
  // the adaptive icon gets its scene as a separate back layer (the sky colour is the fallback)
  swap(
    /"backgroundColor": "#FFF1E3",(\r?\n)(\s*)"foregroundImage"/,
    '"backgroundColor": "#BDE9FA",$1$2"backgroundImage": "./assets/images/android-icon-background.png",$1$2"foregroundImage"',
  );
}
// the splash shows the 3D head a little larger than the flat lion was
if (!config.includes('"imageWidth": 110')) swap(/"imageWidth": 76/, '"imageWidth": 110');

for (const f of FILES) copyFileSync(path.join(next, f), path.join(images, f));
writeFileSync(configFile, config);
console.log(
  'The 3D lion icon is in place (assets/images and app.json). Commit, then build the APK.',
);
