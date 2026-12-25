// Written by tools/story-videos/scripts/render-ui.mjs --blocks. Do not edit.
// Blank 3D toy blocks (classic style), 150 dp square, standing on a soft shadow.
type Asset = number;

export type BlockTone = 'coral' | 'sky' | 'sun' | 'mint' | 'plum';
export const BLOCK_TONES: readonly BlockTone[] = ['coral', 'sky', 'sun', 'mint', 'plum'];
export const BLOCK_ART: Record<BlockTone, Asset> = {
  coral: require('../../../assets/blocks/block_coral.webp'),
  sky: require('../../../assets/blocks/block_sky.webp'),
  sun: require('../../../assets/blocks/block_sun.webp'),
  mint: require('../../../assets/blocks/block_mint.webp'),
  plum: require('../../../assets/blocks/block_plum.webp'),
};

/** The front face, where the letter goes, as fractions of the picture. */
export const BLOCK_FACE = {left: 0.1961, top: 0.3521, width: 0.6098, height: 0.5074};
export const BLOCK_STYLE = 'classic';
