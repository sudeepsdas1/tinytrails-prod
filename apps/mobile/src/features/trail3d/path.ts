/**
 * The shape of the 3D trail: a wavy path that runs away from the viewer (into -z), one stop per
 * day. Pure maths, no GL, so it can be tested and used to place the tappable labels on top.
 */

/** Distance between two day stops, in world units. */
export const SPACING = 6;
/** Half the width of the walking path. */
export const PATH_HALF_WIDTH = 1.3;

/** Sideways position of the path at depth `z`: two gentle waves, so the curve never repeats exactly. */
export const pathX = (z: number): number => 3.4 * Math.sin(z * 0.15) + 1.6 * Math.sin(z * 0.047 + 1);

/** Depth of a day stop; `index` is 0 for day 1. Fractions are allowed (walking between stops). */
export const dayZ = (index: number): number => -index * SPACING;

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

export const dayPoint = (index: number): Point3 => {
  const z = dayZ(index);
  return { x: pathX(z), y: 0, z };
};

/**
 * Which side of the path a day's label goes: towards the inside of the bend, where there is room,
 * and away from the next stretch of path.
 */
export const labelSide = (index: number): -1 | 1 => (pathX(dayZ(index)) > 0 ? -1 : 1);

export interface CameraPose {
  position: Point3;
  target: Point3;
  /** Vertical field of view in degrees. */
  fov: number;
}

/**
 * Where the camera sits when the view is centred on stop `t` (a float). The camera stays behind
 * and above, looking a little ahead, and moves back on narrow (portrait) screens so the path and
 * the trees beside it always fit across the screen.
 */
export function cameraFor(t: number, aspect: number): CameraPose {
  const fov = 55;
  const halfTan = Math.tan(((fov / 2) * Math.PI) / 180);
  // Keep about 5.5 units each side of the path in view, whatever the screen shape.
  const distance = Math.min(30, Math.max(13, 5.5 / (halfTan * Math.max(0.3, aspect))));
  const z = dayZ(t);
  const ahead = z - SPACING * 1.6;
  return {
    position: { x: pathX(z) * 0.7, y: distance * 0.62, z: z + distance * 0.78 },
    target: { x: pathX(ahead) * 0.85, y: 0, z: ahead },
    fov,
  };
}

/** Pixels of finger movement per day when dragging the trail. */
export const PIXELS_PER_DAY = 110;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Deterministic pseudo-random numbers for one cell of the forest (same trees every visit). */
export function seeded(seed: number): () => number {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}
