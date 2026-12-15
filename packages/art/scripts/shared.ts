import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const ART_DIR = join(__dirname, '..', 'art');

export const CATEGORIES = [
  'animals',
  'food',
  'vehicles',
  'home',
  'body',
  'people',
  'nature',
  'music',
  'feelings',
  'shapes',
  'letters',
  'numbers',
  'scenes',
  'ui',
] as const;

export interface ArtFile {
  slug: string;
  category: string;
  file: string;
  xml: string;
}

/** Every art/<category>/<slug>.svg, sorted by category then slug. */
export function listArt(): ArtFile[] {
  const out: ArtFile[] = [];
  for (const cat of readdirSync(ART_DIR)) {
    const dir = join(ART_DIR, cat);
    if (!statSync(dir).isDirectory()) continue;
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.svg')) continue;
      const file = join(dir, f);
      out.push({
        slug: f.slice(0, -4),
        category: cat,
        file: relative(join(ART_DIR, '..'), file).split(sep).join('/'),
        xml: readFileSync(file, 'utf-8'),
      });
    }
  }
  return out.sort((a, b) => (a.category + a.slug).localeCompare(b.category + b.slug));
}
