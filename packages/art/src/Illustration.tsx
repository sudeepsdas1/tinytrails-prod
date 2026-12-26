import { SvgAst, parse } from 'react-native-svg';
import { SOURCES } from './generated/sources';
import { Placeholder } from './Placeholder';
import { toColouring, toSilhouette } from './silhouette';
import { recolour, shade3d } from './style';

export interface IllustrationProps {
  /** File name without extension, e.g. "apple". */
  slug: string;
  size?: number;
  /** Render as a solid shape (shadow-match games). */
  silhouette?: boolean;
  silhouetteColor?: string;
  /** Shown on the placeholder when the illustration has not been drawn yet. */
  label?: string;
  /** Colour swaps, e.g. a red ball made blue: { '#FF6B6B': '#5BC0EB', '#D94F4F': '#3A9BC9' }. */
  colours?: Record<string, string>;
  /** Without the soft 3D light (it is on by default). */
  flat?: boolean;
  /** Colouring-book version in this colour, with its outline kept (white = not painted yet). */
  colouring?: string;
}

/**
 * Parsed pictures, kept for the life of the app. Parsing an SVG's text takes a few milliseconds
 * of JavaScript time, and the same pictures appear again and again (cards, games, the menu), so
 * each one is parsed once instead of every time it appears on screen.
 */
const parsed = new Map<string, ReturnType<typeof parse>>();
function astFor(key: string, xml: () => string) {
  let ast = parsed.get(key);
  if (ast === undefined) {
    ast = parse(xml());
    parsed.set(key, ast);
  }
  return ast;
}

export function hasIllustration(slug: string): boolean {
  return slug in SOURCES;
}

export function Illustration({
  slug,
  size = 120,
  silhouette = false,
  silhouetteColor,
  label,
  colours,
  flat = false,
  colouring,
}: IllustrationProps) {
  const entry = SOURCES[slug];
  if (!entry) {
    if (__DEV__) console.warn(`[art] no illustration for "${slug}"`);
    return <Placeholder size={size} label={label ?? slug} />;
  }
  const swaps = colours ? Object.entries(colours).map(([a, b]) => `${a}>${b}`).join(',') : '';
  const key = silhouette
    ? `${slug}|s|${silhouetteColor ?? ''}`
    : colouring
      ? `${slug}|c|${colouring}`
      : `${slug}|${swaps}|${flat ? 'f' : '3d'}`;
  const ast = astFor(key, () => {
    if (silhouette) return toSilhouette(entry.xml, silhouetteColor);
    if (colouring) {
      // a white page stays flat; paint gets the same soft 3D light as every picture
      const page = toColouring(entry.xml, colouring);
      return colouring.toUpperCase() === '#FFFFFF' ? page : shade3d(page);
    }
    const xml = colours ? recolour(entry.xml, colours) : entry.xml;
    return flat ? xml : shade3d(xml);
  });
  return <SvgAst ast={ast} override={{ width: size, height: size }} />;
}
