import { SvgXml } from 'react-native-svg';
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
  const xml = silhouette ? toSilhouette(entry.xml, silhouetteColor) : entry.xml;
  return <SvgXml xml={xml} width={size} height={size} />;
}
