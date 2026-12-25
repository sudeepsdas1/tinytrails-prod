// Written by tools/story-videos/scripts/render-ui.mjs. Do not edit.
// A bundled picture (what require() gives in React Native).
type Asset = number;

/** The trail's 3D play button (96 x 80 dp, standing on its bottom edge) and its soft shadow (96 x 24 dp). */
export const PLAY_ART: { button: Asset; shadow: Asset } = { button: require('../../../assets/ui/play_button.webp'), shadow: require('../../../assets/ui/play_shadow.webp') };

/** The trail's Stories and Rhymes entry (96 dp square, outlined). */
export const STORY_ENTRY_ART: Asset = require('../../../assets/ui/story_entry.webp');

export type BuddyPose = 'idle' | 'blink' | 'waveA' | 'waveB';
/** Each buddy in 3D (150 dp square, standing on the bottom edge): idle, blink and two waving frames. */
export const BUDDY_ART: Record<string, Record<BuddyPose, Asset>> = {
  lion: { idle: require('../../../assets/ui/buddy/lion_idle.webp'), blink: require('../../../assets/ui/buddy/lion_blink.webp'), waveA: require('../../../assets/ui/buddy/lion_waveA.webp'), waveB: require('../../../assets/ui/buddy/lion_waveB.webp') },
  bunny: { idle: require('../../../assets/ui/buddy/bunny_idle.webp'), blink: require('../../../assets/ui/buddy/bunny_blink.webp'), waveA: require('../../../assets/ui/buddy/bunny_waveA.webp'), waveB: require('../../../assets/ui/buddy/bunny_waveB.webp') },
  panda: { idle: require('../../../assets/ui/buddy/panda_idle.webp'), blink: require('../../../assets/ui/buddy/panda_blink.webp'), waveA: require('../../../assets/ui/buddy/panda_waveA.webp'), waveB: require('../../../assets/ui/buddy/panda_waveB.webp') },
  fox: { idle: require('../../../assets/ui/buddy/fox_idle.webp'), blink: require('../../../assets/ui/buddy/fox_blink.webp'), waveA: require('../../../assets/ui/buddy/fox_waveA.webp'), waveB: require('../../../assets/ui/buddy/fox_waveB.webp') },
  owl: { idle: require('../../../assets/ui/buddy/owl_idle.webp'), blink: require('../../../assets/ui/buddy/owl_blink.webp'), waveA: require('../../../assets/ui/buddy/owl_waveA.webp'), waveB: require('../../../assets/ui/buddy/owl_waveB.webp') },
  elephant: { idle: require('../../../assets/ui/buddy/elephant_idle.webp'), blink: require('../../../assets/ui/buddy/elephant_blink.webp'), waveA: require('../../../assets/ui/buddy/elephant_waveA.webp'), waveB: require('../../../assets/ui/buddy/elephant_waveB.webp') },
  koala: { idle: require('../../../assets/ui/buddy/koala_idle.webp'), blink: require('../../../assets/ui/buddy/koala_blink.webp'), waveA: require('../../../assets/ui/buddy/koala_waveA.webp'), waveB: require('../../../assets/ui/buddy/koala_waveB.webp') },
  tiger: { idle: require('../../../assets/ui/buddy/tiger_idle.webp'), blink: require('../../../assets/ui/buddy/tiger_blink.webp'), waveA: require('../../../assets/ui/buddy/tiger_waveA.webp'), waveB: require('../../../assets/ui/buddy/tiger_waveB.webp') },
};
