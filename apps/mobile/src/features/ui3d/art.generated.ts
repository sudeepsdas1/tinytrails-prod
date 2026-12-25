// Written by tools/story-videos/scripts/render-ui.mjs. Do not edit.
// A bundled picture (what require() gives in React Native).
type Asset = number;

/** The 3D play button (96 x 96 dp, resting on its bottom edge) and its soft shadow (96 x 24 dp). */
export const PLAY_ART: { button: Asset; shadow: Asset } = { button: require('../../../assets/ui/play_button.webp'), shadow: require('../../../assets/ui/play_shadow.webp') };
export const PLAY_SIZE = { width: 96, height: 96 };

/** The trail's Stories and Rhymes entry (96 dp square, outlined). */
export const STORY_ENTRY_ART: Asset = require('../../../assets/ui/story_entry.webp');

export type BuddyPose = 'idle' | 'blink';
/** Each buddy's head in 3D (150 dp square, resting on the bottom edge): eyes open, and a blink. */
export const BUDDY_ART: Record<string, Record<BuddyPose, Asset>> = {
  lion: { idle: require('../../../assets/ui/buddy/lion_idle.webp'), blink: require('../../../assets/ui/buddy/lion_blink.webp') },
  bunny: { idle: require('../../../assets/ui/buddy/bunny_idle.webp'), blink: require('../../../assets/ui/buddy/bunny_blink.webp') },
  panda: { idle: require('../../../assets/ui/buddy/panda_idle.webp'), blink: require('../../../assets/ui/buddy/panda_blink.webp') },
  fox: { idle: require('../../../assets/ui/buddy/fox_idle.webp'), blink: require('../../../assets/ui/buddy/fox_blink.webp') },
  owl: { idle: require('../../../assets/ui/buddy/owl_idle.webp'), blink: require('../../../assets/ui/buddy/owl_blink.webp') },
  elephant: { idle: require('../../../assets/ui/buddy/elephant_idle.webp'), blink: require('../../../assets/ui/buddy/elephant_blink.webp') },
  koala: { idle: require('../../../assets/ui/buddy/koala_idle.webp'), blink: require('../../../assets/ui/buddy/koala_blink.webp') },
  tiger: { idle: require('../../../assets/ui/buddy/tiger_idle.webp'), blink: require('../../../assets/ui/buddy/tiger_blink.webp') },
};
