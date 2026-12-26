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
 * Lines in other colours blend into the paint, except white shine lines, which stay.
 */
export function toColouring(xml: string, color = '#FFFFFF'): string {
  return xml
    .replace(/fill="(#[0-9a-fA-F]{3,8})"/g, (m, hex: string) => (hex.toUpperCase() === INK ? m : `fill="${color}"`))
    .replace(/stroke="(#[0-9a-fA-F]{3,8})"/g, (m, hex: string) =>
      hex.toUpperCase() === INK || hex.toUpperCase() === '#FFFFFF' ? m : `stroke="${color}"`,
    );
}
