export const INK = '#2B2D42';

/** Solid single-colour version of an illustration, for shadow-matching games. */
export function toSilhouette(xml: string, color: string = INK): string {
  return xml
    .replace(/fill="#[0-9a-fA-F]{3,8}"/g, `fill="${color}"`)
    .replace(/stroke="#[0-9a-fA-F]{3,8}"/g, `stroke="${color}"`);
}

/**
 * A colouring-book version: every filled area takes one colour (white for a page not painted yet)
 * while the dark outline and dark details (eyes, nostrils) stay, so a child sees a drawing to
 * colour in rather than a grey blob.
 * Light shapes drawn without an outline are shading, shine or cheeks laid over a part: they are left out,
 * so they cannot cover the outline or show as stray patches. A line in the picture's main colour
 * (its most used fill) is part of the body (an elephant's trunk) and takes the paint; other lines
 * keep their own colour (an apple's brown stem, a sock's stripes, drumsticks, white shine).
 */
export function toColouring(xml: string, color = '#FFFFFF'): string {
  const uses = new Map<string, number>();
  for (const m of xml.matchAll(/fill="(#[0-9a-fA-F]{3,8})"/g)) {
    const hex = m[1]!.toUpperCase();
    if (hex !== INK && hex !== '#FFFFFF') uses.set(hex, (uses.get(hex) ?? 0) + 1);
  }
  const main = [...uses].sort((a, b) => b[1] - a[1])[0]?.[0];
  return xml
    .replace(/<(?:path|circle|ellipse|rect|polygon)\b[^>]*\bstroke="none"[^>]*\/>/g, (m) => (/\bfill="#/.test(m) && !m.includes(`fill="${INK}"`) ? '' : m))
    .replace(/fill="(#[0-9a-fA-F]{3,8})"/g, (m, hex: string) => (hex.toUpperCase() === INK ? m : `fill="${color}"`))
    .replace(/stroke="(#[0-9a-fA-F]{3,8})"/g, (m, hex: string) => (hex.toUpperCase() === main ? `stroke="${color}"` : m));
}
