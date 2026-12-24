// The game stage pictures (tools/story-videos/scripts/render-stage.mjs).
// Only the parts that show around the game board are pictures; the middle is a plain colour.
export const STAGE_ART = {
  /** sky, sun, clouds and far trees (360 × 250 dp), at the top */
  top: require('../../../../assets/stage/top.webp') as number,
  /** bushes, meadow, flowers and the path (360 × 170 dp), at the bottom */
  bottom: require('../../../../assets/stage/bottom.webp') as number,
  /** the front grass strip (360 × 110 dp), swaying on its own */
  front: require('../../../../assets/stage/front.webp') as number,
};
export const STAGE_RATIO = { top: 250 / 360, bottom: 170 / 360, front: 110 / 360 };

/** The plain colour between the strips (behind the board). */
export const STAGE_MID = '#C4E7C9';
