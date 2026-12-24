/**
 * Pre-rendered 3D reward art (made by tools/story-videos/scripts/render-rewards.mjs, WebP with
 * @2x/@3x stills). The app never draws these in 3D itself, so they cost no more than any picture.
 */
/** A bundled picture (Metro gives each required file a number). */
type Asset = number;

export type ToffeeColour = 'strawberry' | 'mango' | 'mint' | 'gold';

/** The everyday colours; each earned toffee picks one at random. Gold is the end-of-day toffee. */
export const EVERYDAY_COLOURS: readonly ToffeeColour[] = ['strawberry', 'mango', 'mint'];

export const TOFFEE_STILL: Record<ToffeeColour, Asset> = {
  strawberry: require('../../../assets/rewards/toffee_strawberry.webp'),
  mango: require('../../../assets/rewards/toffee_mango.webp'),
  mint: require('../../../assets/rewards/toffee_mint.webp'),
  gold: require('../../../assets/rewards/toffee_gold.webp'),
};

/** One full turn, looping (animated WebP). */
export const TOFFEE_SPIN: Record<ToffeeColour, Asset> = {
  strawberry: require('../../../assets/rewards/toffee_spin_strawberry.webp'),
  mango: require('../../../assets/rewards/toffee_spin_mango.webp'),
  mint: require('../../../assets/rewards/toffee_spin_mint.webp'),
  gold: require('../../../assets/rewards/toffee_spin_gold.webp'),
};

/** A puffy golden star, for the golden toffee's sparkle trail. */
export const SPARKLE: Asset = require('../../../assets/rewards/sparkle.webp');

/** The glass jar holding 0 to 9 toffees (a day has at most 8 activities plus the golden toffee). */
const JAR: Asset[] = [
  require('../../../assets/rewards/jar_0.webp'),
  require('../../../assets/rewards/jar_1.webp'),
  require('../../../assets/rewards/jar_2.webp'),
  require('../../../assets/rewards/jar_3.webp'),
  require('../../../assets/rewards/jar_4.webp'),
  require('../../../assets/rewards/jar_5.webp'),
  require('../../../assets/rewards/jar_6.webp'),
  require('../../../assets/rewards/jar_7.webp'),
  require('../../../assets/rewards/jar_8.webp'),
  require('../../../assets/rewards/jar_9.webp'),
];

export const JAR_MAX = JAR.length - 1;

export const jarArt = (count: number): Asset =>
  JAR[Math.max(0, Math.min(JAR_MAX, Math.floor(count)))]!;

export const randomToffeeColour = (random: () => number = Math.random): ToffeeColour =>
  EVERYDAY_COLOURS[Math.floor(random() * EVERYDAY_COLOURS.length) % EVERYDAY_COLOURS.length]!;
