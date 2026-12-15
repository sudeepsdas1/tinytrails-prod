// Copies the read-only curriculum spec into this package. Run after the generator changes.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', '..', 'reference', 'curriculum', 'spec');
const dst = join(here, '..', 'data');
mkdirSync(dst, { recursive: true });
for (const f of ['age2_level1.json', 'age3_level2.json', 'assets_manifest.csv']) {
  copyFileSync(join(src, f), join(dst, f));
  console.log(`copied ${f}`);
}
