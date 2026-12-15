import { getArtEntry, imageSlug } from '@tinytrails/content';
import { ConceptCard, Illustration, Placeholder, hasIllustration } from '@tinytrails/art';

/**
 * Shows a curriculum picture key (`img/apple.jpg`) as its SVG illustration. Lesson titles that
 * cannot be drawn show a label card; anything not drawn yet shows a neutral placeholder. Never an emoji.
 */
export function ContentImage({
  image,
  label,
  size = 160,
  silhouette = false,
}: {
  image: string;
  label: string;
  size?: number;
  silhouette?: boolean;
}) {
  const slug = imageSlug(image);
  if (hasIllustration(slug)) {
    return <Illustration slug={slug} size={size} label={label} silhouette={silhouette} />;
  }
  if (getArtEntry(image)?.kind === 'concept') return <ConceptCard label={label} size={size} />;
  return <Placeholder size={size} label={label} />;
}
