import { SvgAst, parse } from 'react-native-svg';
import { SOURCES } from './generated/sources';
import { Placeholder } from './Placeholder';
import { toSilhouette } from './silhouette';

export interface IllustrationProps {
  /** File name without extension, e.g. "apple". */
  slug: string;
  size?: number;
  /** Render as a solid shape (shadow-match games). */
  silhouette?: boolean;
  silhouetteColor?: string;
  /** Shown on the placeholder when the illustration has not been drawn yet. */
  label?: string;
}

/**
 * Parsed pictures, kept for the life of the app. Parsing an SVG's text takes a few milliseconds
 * of JavaScript time, and the same pictures appear again and again (cards, games, the menu), so
 * each one is parsed once instead of every time it appears on screen.
 */
const parsed = new Map<string, ReturnType<typeof parse>>();
function astFor(key: string, xml: string) {
  let ast = parsed.get(key);
  if (ast === undefined) {
    ast = parse(xml);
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
}: IllustrationProps) {
  const entry = SOURCES[slug];
  if (!entry) {
    if (__DEV__) console.warn(`[art] no illustration for "${slug}"`);
    return <Placeholder size={size} label={label ?? slug} />;
  }
  const key = silhouette ? `${slug}|s|${silhouetteColor ?? ''}` : slug;
  const ast = astFor(key, silhouette ? toSilhouette(entry.xml, silhouetteColor) : entry.xml);
  return <SvgAst ast={ast} override={{ width: size, height: size }} />;
}
