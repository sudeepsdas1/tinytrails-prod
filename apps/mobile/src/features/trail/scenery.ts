/** The look of each month's stretch of forest, and the animal that waits every 10th day. */
export interface MonthScenery {
  /** Illustration slugs scattered beside the path. */
  props: string[];
  /** Soft ground colour for the month. */
  ground: string;
}

export const MONTH_SCENERY: Record<number, MonthScenery> = {
  1: { props: ['trail_tree_round', 'trail_flowers', 'sun', 'trail_bush'], ground: '#E6F5DC' },
  2: { props: ['trail_tree_round', 'trail_bush', 'grass', 'sunflower'], ground: '#EAF6D5' },
  3: { props: ['tree', 'trail_bush', 'tulip', 'trail_flowers'], ground: '#E3F4E2' },
  4: { props: ['trail_tree_round', 'nest', 'bird_and_nest', 'clouds'], ground: '#DDF1F2' },
  5: { props: ['trail_hill', 'trail_tree_pine', 'cloud', 'trail_bush'], ground: '#E8F0DA' },
  6: { props: ['trail_tree_pine', 'trail_hill', 'trail_bush', 'sun'], ground: '#DCEFD3' },
  7: { props: ['bee_tree', 'flower', 'flowers', 'trail_bush'], ground: '#F0F5D3' },
  8: {
    props: ['trail_tree_round', 'trail_flowers', 'trail_pond', 'trail_bush'],
    ground: '#E1F3E8',
  },
  9: { props: ['trail_tree_round', 'rain', 'clouds', 'trail_bush'], ground: '#DDEBE6' },
  10: { props: ['sunflower', 'rainbow', 'trail_flowers', 'trail_tree_round'], ground: '#F3F2D2' },
  11: { props: ['trail_pond', 'trail_tree_pine', 'trail_bush', 'leaves'], ground: '#E4EFDB' },
  12: { props: ['trail_tree_round', 'rainbow', 'stars', 'sunflower'], ground: '#EFEAD9' },
};

/** One animal for each tenth day: 10, 20, ... 360. */
export const SURPRISE_ANIMALS = [
  'ant',
  'bat',
  'bear',
  'bee',
  'bird',
  'camel',
  'cat',
  'cow',
  'crab',
  'dog',
  'duck',
  'elephant',
  'fish',
  'frog',
  'giraffe',
  'goat',
  'hedgehog',
  'hen',
  'kitten',
  'lion',
  'monkey',
  'octopus',
  'owl',
  'penguin',
  'pig',
  'polar_bear',
  'rabbit',
  'sheep',
  'starfish',
  'tiger',
  'turtle',
  'whale',
  'puppy',
  'little_bear',
  'big_dog',
  'big_bear',
] as const;

export const isSurpriseDay = (day: number): boolean => day > 0 && day % 10 === 0;

/** The animal waiting on a surprise day, or undefined on other days. */
export const surpriseAnimal = (day: number): string | undefined =>
  isSurpriseDay(day) ? SURPRISE_ANIMALS[(day / 10 - 1) % SURPRISE_ANIMALS.length] : undefined;

/** Slug for a prop beside the path: alternates sides, picks from the month's set. */
export function propFor(month: number, index: number): { slug: string; side: -1 | 1 } {
  const set = (MONTH_SCENERY[month] ?? MONTH_SCENERY[1]!).props;
  return { slug: set[index % set.length] ?? 'trail_bush', side: index % 2 === 0 ? -1 : 1 };
}
