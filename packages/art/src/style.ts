/**
 * Picture styling done on the SVG text, before it is drawn:
 * - `recolour` swaps colours (a ball's red body and its darker side become blue and darker blue);
 * - `shade3d` gives every filled shape a soft round light, so the flat drawings look like little
 *   toys: lighter at the top left, the colour itself in the middle, darker at the bottom right,
 *   with a small shine on the larger shapes. Ink outlines, eyes, whites and see-through parts stay flat.
 * Plain string work, so it runs the same in the app and in the gallery script.
 */

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB | null => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as RGB;
};
const rgbToHex = (c: RGB): string =>
  `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

/** Mixes towards white (amount > 0) or towards a deep shade of the same colour (amount < 0). */
export function tone(hex: string, amount: number): string {
  const c = hexToRgb(hex);
  if (!c) return hex;
  if (amount >= 0) return rgbToHex(c.map((v) => v + (255 - v) * amount) as RGB);
  // darker: keep the hue rich instead of going grey
  const k = 1 + amount;
  return rgbToHex(c.map((v) => v * k) as RGB);
}

const lightness = (c: RGB) => (Math.max(...c) + Math.min(...c)) / 2 / 255;

/** Swaps whole colours, e.g. { '#FF6B6B': '#5BC0EB', '#D94F4F': '#3A9BC9' }. Case does not matter. */
export function recolour(xml: string, map: Record<string, string>): string {
  const swaps = new Map(Object.entries(map).map(([from, to]) => [from.toUpperCase(), to]));
  if (!swaps.size) return xml;
  // one pass, so a swapped colour is never swapped again
  return xml.replace(/#[0-9a-fA-F]{6}\b/g, (hex) => swaps.get(hex.toUpperCase()) ?? hex);
}

const INK = /^#2B2D42$/i;

/** Whether a fill gets the soft 3D light (not ink, not near-white, not near-black). */
function shadeable(hex: string): boolean {
  if (INK.test(hex)) return false;
  const c = hexToRgb(hex);
  if (!c) return false;
  const l = lightness(c);
  return l > 0.16 && l < 0.95;
}

/**
 * The soft 3D look. Each colour gets one radial gradient (sized to each shape it fills), so one
 * drawing adds only a few small gradients however many shapes it has.
 */
export function shade3d(xml: string): string {
  if (xml.includes('data-flat')) return xml;
  const colours = new Set<string>();
  const out = xml.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (m, hex: string) => {
    if (!shadeable(hex)) return m;
    const key = hex.replace('#', '').toUpperCase();
    colours.add(key);
    return `fill="url(#s3d${key})"`;
  });
  if (colours.size === 0) return xml;
  const defs = [...colours]
    .map((key) => {
      const hex = `#${key}`;
      return (
        `<radialGradient id="s3d${key}" cx="34%" cy="28%" r="82%" fx="30%" fy="22%">` +
        `<stop offset="0%" stop-color="${tone(hex, 0.52)}"/>` +
        `<stop offset="50%" stop-color="${hex}"/>` +
        `<stop offset="100%" stop-color="${tone(hex, -0.3)}"/>` +
        `</radialGradient>`
      );
    })
    .join('');
  return out.replace(/<svg([^>]*)>/, `<svg$1><defs>${defs}</defs>`);
}
