import { GIFTS, GIFT_EVERY, giftForDay, giftLine, isGoldenGiftDay, type Gift } from '@tinytrails/models';
import { instrumentSound, type SoundName } from '@/features/audio/sounds';

export { GIFTS, GIFT_EVERY, giftForDay, giftLine, isGoldenGiftDay, type Gift };

export { GIFT_LINES } from './lines';

/** The gift's own sound (a squeak for the duck, a horn for the car). */
export const giftSound = (g: Gift): SoundName => instrumentSound(g.sound) ?? 'pop';

/** Gifts won (their day is finished) but still in their box, oldest first. */
export function unopenedGifts(isDone: (day: number) => boolean, opened: readonly number[]): Gift[] {
  return GIFTS.filter((g) => isDone(g.day) && !opened.includes(g.day));
}

/** The next gift still to win, or undefined when all 36 are won. */
export function nextGift(isDone: (day: number) => boolean): Gift | undefined {
  return GIFTS.find((g) => !isDone(g.day));
}
