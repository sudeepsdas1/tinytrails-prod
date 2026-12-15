export const INK = '#2B2D42';

/** Solid single-colour version of an illustration, for shadow-matching games. */
export function toSilhouette(xml: string, color: string = INK): string {
  return xml
    .replace(/fill="#[0-9a-fA-F]{3,8}"/g, `fill="${color}"`)
    .replace(/stroke="#[0-9a-fA-F]{3,8}"/g, `stroke="${color}"`);
}
