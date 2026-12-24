/**
 * The 36 gifts: one every 10 finished journey days (days 10, 20 ... 360). Every 30th day comes in
 * a golden box. The list and its order are from the product brief (3D rewards prompt, Task 2);
 * the month toys on days 30, 60 ... 360 match the curriculum's `monthToy`.
 */
export type GiftMotion = 'bounce' | 'wiggle' | 'hop' | 'drive' | 'fly' | 'spin' | 'rock' | 'tip';

export interface Gift {
  /** Journey day that wins it. */
  day: number;
  id: string;
  /** The name on the shelf, as in the brief ("Wooden blocks"). */
  label: string;
  /** As the buddy says it ("Wow! A set of wooden blocks for you!"). */
  name: string;
  /** What it does when the child taps it in the Memories room. */
  motion: GiftMotion;
  /** Name of the app sound it makes (apps/mobile/src/features/audio/sounds.ts). */
  sound: string;
}

const LIST: [string, string, GiftMotion, string][] = [
  ['ball', 'bouncy ball', 'bounce', 'ball'],
  ['duck', 'rubber duck', 'wiggle', 'squeak'],
  ['teddy_brown', 'brown teddy bear', 'hop', 'squeeze'],
  ['blocks', 'set of wooden blocks', 'wiggle', 'clack'],
  ['xylophone', 'toy xylophone', 'wiggle', 'xylophone'],
  ['red_car', 'little red car', 'drive', 'car_horn'],
  ['rings', 'set of stacking rings', 'wiggle', 'boop'],
  ['shape_sorter', 'shape sorter', 'wiggle', 'clack'],
  ['panda', 'panda teddy', 'hop', 'squeeze'],
  ['watering_can', 'toy watering can', 'tip', 'tap_water'],
  ['tricycle', 'toy tricycle', 'drive', 'bicycle_bell'],
  ['blue_bus', 'blue bus', 'drive', 'car_horn'],
  ['spinning_top', 'spinning top', 'spin', 'whistle'],
  ['toy_phone', 'toy phone', 'wiggle', 'phone'],
  ['bunny', 'bunny teddy', 'hop', 'squeeze'],
  ['drum', 'toy drum', 'bounce', 'drum'],
  ['kite', 'kite', 'fly', 'whoosh'],
  ['fire_engine', 'fire engine', 'drive', 'siren'],
  ['boat', 'toy boat', 'rock', 'toot'],
  ['bubble_wand', 'bubble wand', 'wiggle', 'pop'],
  ['elephant', 'elephant teddy', 'hop', 'trumpet'],
  ['puzzle_box', 'puzzle box', 'wiggle', 'clack'],
  ['rocket', 'toy rocket', 'fly', 'whoosh'],
  ['green_train', 'green train', 'drive', 'train'],
  ['aeroplane', 'toy aeroplane', 'fly', 'plane'],
  ['tea_set', 'toy tea set', 'wiggle', 'cup'],
  ['lion', 'lion teddy', 'hop', 'squeeze'],
  ['rattle', 'musical rattle', 'wiggle', 'shaker'],
  ['bucket_spade', 'beach bucket and spade', 'tip', 'spoon'],
  ['auto_rickshaw', 'yellow auto-rickshaw', 'drive', 'car_horn'],
  ['toy_piano', 'toy piano', 'bounce', 'piano'],
  ['dinosaur', 'toy dinosaur', 'hop', 'squeeze'],
  ['polar_bear', 'polar bear teddy', 'hop', 'squeeze'],
  ['star_wand', 'magic star wand', 'spin', 'golden'],
  ['guitar', 'little guitar', 'wiggle', 'guitar'],
  ['gold_car', 'gold racing car', 'drive', 'golden'],
];

const LABELS = [
  'Bouncy ball',
  'Rubber duck',
  'Brown teddy bear',
  'Wooden blocks',
  'Toy xylophone',
  'Little red car',
  'Stacking rings',
  'Shape sorter',
  'Panda teddy',
  'Toy watering can',
  'Toy tricycle',
  'Blue bus',
  'Spinning top',
  'Toy phone',
  'Bunny teddy',
  'Toy drum',
  'Kite',
  'Fire engine',
  'Toy boat',
  'Bubble wand',
  'Elephant teddy',
  'Puzzle box',
  'Toy rocket',
  'Green train',
  'Toy aeroplane',
  'Toy tea set',
  'Lion teddy',
  'Musical rattle',
  'Beach bucket and spade',
  'Yellow auto-rickshaw',
  'Toy piano',
  'Toy dinosaur',
  'Polar bear teddy',
  'Magic star wand',
  'Little guitar',
  'Gold racing car',
];

export const GIFTS: readonly Gift[] = LIST.map(([id, name, motion, sound], i) => ({
  day: (i + 1) * 10,
  id,
  label: LABELS[i]!,
  name,
  motion,
  sound,
}));

export const GIFT_EVERY = 10;
/** Every 30th day the gift comes in a golden box (and day 360 is the grand prize). */
export const isGoldenGiftDay = (day: number): boolean => day % 30 === 0;
export const giftForDay = (day: number): Gift | undefined =>
  day % GIFT_EVERY === 0 ? GIFTS[day / GIFT_EVERY - 1] : undefined;

/** "a bouncy ball", "an elephant teddy". */
export const withArticle = (name: string): string => (/^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`);

/** What the buddy says when the box opens. */
export const giftLine = (g: Gift): string => {
  const n = withArticle(g.name);
  return `Wow! ${n[0]!.toUpperCase()}${n.slice(1)} for you!`;
};
