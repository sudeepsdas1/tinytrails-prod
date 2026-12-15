export interface ArtEntry {
  svg: string;
  category: string;
  /** "concept" means a lesson title that cannot be drawn as one picture (shown as a card). */
  kind: 'illustration' | 'concept';
  label: string;
  status: 'drawn' | 'missing';
  uses: number;
}

let cache: Record<string, ArtEntry> | null = null;

/** Looks up an `img/<slug>.jpg` key from the curriculum in the generated art map. */
export function getArtEntry(imageKey: string): ArtEntry | undefined {
  cache ??= require('../art-map.json') as Record<string, ArtEntry>;
  return cache[imageKey];
}

/** `img/apple.jpg` -> `apple` (the file name of the SVG in packages/art). */
export function imageSlug(imageKey: string): string {
  return imageKey.replace(/^img\//, '').replace(/\.jpg$/, '');
}
