import * as THREE from 'three';
import { PATH_HALF_WIDTH, SPACING, clamp, dayZ, labelSide, pathX, seeded } from './path';
import { createPresent, type Present, type ToyModel } from './presents';

/**
 * The 3D forest, built only from simple shapes in code (no model files, no pictures), in the
 * flat-shaded, rounded, friendly style of docs/ART_STYLE.md.
 *
 * The forest is loaded in pieces ("chunks") of four days as the child scrolls: only the pieces
 * around the view exist, at most one new piece is built per frame (so scrolling never stalls on
 * a big rebuild), and pieces left behind are thrown away. Every chunk writes its trees into its
 * own slot of shared instanced meshes, so the number of draw calls stays the same however far
 * the child walks.
 */

/** Days in one chunk, and the stretch of z it covers. */
const CHUNK_STOPS = 4;
const CHUNK_LENGTH = CHUNK_STOPS * SPACING;
/** Chunks that can be loaded at once (the view needs at most six). */
const SLOTS = 7;
/** Stops kept loaded behind and ahead of the view (fog hides everything past about 15). */
const KEEP_BEHIND = 3;
const KEEP_AHEAD = 16;
/** In light mode the fog comes closer, so less is needed ahead. */
const KEEP_AHEAD_LITE = 12;
/** Top (nearest the viewer) z of chunk `c`. Chunk -1 is the meadow in front of day 1. */
const chunkTop = (c: number) => SPACING / 2 - c * CHUNK_LENGTH;

export type StopStatus = 'done' | 'next' | 'open' | 'locked';

interface Palette {
  sky: string;
  ground: string;
  grass: string;
  leaves: string[];
  flowers: string[];
}

/** One look per month, so the forest changes as the year goes on. */
export const MONTH_PALETTES: Record<number, Palette> = {
  1: { sky: '#CDEBFF', ground: '#9ED37E', grass: '#86C46A', leaves: ['#5DAE5B', '#73C064', '#4E9E57'], flowers: ['#FF6B6B', '#FFC93C', '#F15BB5'] },
  2: { sky: '#D2EEFF', ground: '#A6D77C', grass: '#8CC867', leaves: ['#62B35A', '#7FC565', '#3F9A55'], flowers: ['#FFC93C', '#FF9F1C', '#FFFFFF'] },
  3: { sky: '#D6F0FF', ground: '#A3D88A', grass: '#88C774', leaves: ['#58AE63', '#8BCB6B', '#479F5C'], flowers: ['#F15BB5', '#9B5DE5', '#FF6B6B'] },
  4: { sky: '#C9EAF7', ground: '#97D08E', grass: '#7DBF78', leaves: ['#4FA66A', '#6DBB72', '#3D9462'], flowers: ['#5BC0EB', '#FFFFFF', '#FFC93C'] },
  5: { sky: '#D9EEFA', ground: '#B3D682', grass: '#98C66C', leaves: ['#6BAF52', '#A0CC5A', '#4F9A4C'], flowers: ['#FF9F1C', '#FFC93C', '#FF6B6B'] },
  6: { sky: '#CFE8FF', ground: '#8FCB74', grass: '#76B95F', leaves: ['#3F9650', '#5DAA4F', '#2F8447'], flowers: ['#FFC93C', '#F15BB5', '#FFFFFF'] },
  7: { sky: '#E2F2FF', ground: '#BFDB78', grass: '#A5CB62', leaves: ['#7DB547', '#A8CF4E', '#5E9F43'], flowers: ['#FFC93C', '#FF9F1C', '#FF6B6B'] },
  8: { sky: '#CBEFF2', ground: '#9AD39A', grass: '#7EC184', leaves: ['#4FAB79', '#69C08A', '#3B9468'], flowers: ['#5BC0EB', '#9B5DE5', '#FFFFFF'] },
  9: { sky: '#DCE9F0', ground: '#B9C97C', grass: '#A1B568', leaves: ['#E09A3E', '#C9783A', '#8FAE4B'], flowers: ['#FF9F1C', '#FF6B6B', '#FFC93C'] },
  10: { sky: '#F1E9D8', ground: '#C9C77A', grass: '#B3B166', leaves: ['#E8833A', '#D95F3B', '#F0B340'], flowers: ['#FF6B6B', '#FFC93C', '#9B5DE5'] },
  11: { sky: '#E3EAF0', ground: '#BDBF8A', grass: '#A6A874', leaves: ['#C46A3A', '#9E7B4A', '#7C9A55'], flowers: ['#FFFFFF', '#FFC93C', '#F15BB5'] },
  12: { sky: '#E8F1FA', ground: '#E9F0F2', grass: '#D7E3E6', leaves: ['#3F8A5C', '#5C9E73', '#2F7550'], flowers: ['#FF6B6B', '#FFFFFF', '#5BC0EB'] },
};

const STOP_COLOUR: Record<StopStatus, string> = {
  done: '#7BD389',
  next: '#FF9F43',
  open: '#FFF4E0',
  locked: '#B8BEC6',
};

const PATH_COLOUR = new THREE.Color('#E9C98F');
const PATH_EDGE = new THREE.Color('#C9A46B');
const TRUNK = '#9A6B47';
const ROCK = '#A7ADB5';

function instanced(geometry: THREE.BufferGeometry, color: string | null, count: number) {
  const material = new THREE.MeshLambertMaterial({
    color: color ?? '#FFFFFF',
    flatShading: true,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (!color) mesh.setColorAt(0, new THREE.Color('#FFFFFF'));
  mesh.count = count;
  mesh.frustumCulled = false;
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let k = 0; k < count; k += 1) mesh.setMatrixAt(k, hidden);
  return mesh;
}

const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * One kind of shape, drawn with one instanced mesh. The mesh is split into equal slots, one per
 * loaded chunk: `begin(slot)`, `add(...)` as many times as needed, then `end()`, which hides the
 * unused rest of the slot. Writes only go to the CPU copy; `flush()` sends changes to the GPU:
 * only the slots that changed when `partial` is on (a new chunk then uploads about a seventh of
 * the buffer instead of all of it), or the whole buffer otherwise.
 */
class Batch {
  private n = 0;
  private start = 0;
  private stop = 0;
  /** Instances changed since the last flush: [lo, hi). */
  private lo = Infinity;
  private hi = -Infinity;
  constructor(
    public mesh: THREE.InstancedMesh,
    public perSlot: number,
    private partial = false,
  ) {}
  begin(slot: number) {
    this.n = slot * this.perSlot;
    this.start = this.n;
    this.stop = this.n + this.perSlot;
  }
  end() {
    for (; this.n < this.stop; this.n += 1) this.mesh.setMatrixAt(this.n, HIDDEN);
    this.lo = Math.min(this.lo, this.start);
    this.hi = Math.max(this.hi, this.stop);
  }
  /** Hides a whole slot (its chunk was thrown away). */
  clear(slot: number) {
    this.begin(slot);
    this.end();
  }
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, rotY = 0, color?: THREE.Color) {
    if (this.n >= this.stop) return;
    this.e.set(0, rotY, 0);
    this.q.setFromEuler(this.e);
    this.p.set(x, y, z);
    this.s.set(sx, sy, sz);
    this.m.compose(this.p, this.q, this.s);
    this.mesh.setMatrixAt(this.n, this.m);
    if (color) this.mesh.setColorAt(this.n, color);
    this.n += 1;
  }
  flush() {
    if (this.hi <= this.lo) return;
    const { instanceMatrix, instanceColor } = this.mesh;
    if (this.partial && this.hi - this.lo < this.mesh.count) {
      instanceMatrix.addUpdateRange(this.lo * 16, (this.hi - this.lo) * 16);
      instanceColor?.addUpdateRange(this.lo * 3, (this.hi - this.lo) * 3);
    }
    this.lo = Infinity;
    this.hi = -Infinity;
    instanceMatrix.needsUpdate = true;
    if (instanceColor) instanceColor.needsUpdate = true;
  }
}

/**
 * Makes leaves sway in the breeze on the graphics chip: the top of each shape moves a little,
 * its base stays put, and every tree moves at its own phase. Costs nothing on the JS side.
 * The amount is a uniform, so every swaying material shares one compiled program (each program
 * compiled is a pause when the trail opens).
 */
function sway(material: THREE.Material, time: { value: number }, amount: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.uniforms.uSway = { value: amount };
    shader.vertexShader =
      'uniform float uTime;\nuniform float uSway;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        [
          '#include <begin_vertex>',
          '#ifdef USE_INSTANCING',
          'float swayPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;',
          '#else',
          'float swayPhase = 0.0;',
          '#endif',
          'float swayLift = max(0.0, position.y + 0.5);',
          'transformed.x += sin(uTime * 1.6 + swayPhase) * uSway * swayLift;',
          'transformed.z += cos(uTime * 1.3 + swayPhase) * uSway * 0.6 * swayLift;',
        ].join('\n'),
      );
  };
  // Marks the program as different from plain (non-swaying) materials.
  material.customProgramCacheKey = () => 'sway';
}

/** A butterfly wing: a rounded flat shape lying in the XZ plane, reaching out along +x. */
function wingGeometry() {
  const geo = new THREE.BufferGeometry();
  const v = [0, 0, 0, 0.5, 0, -0.55, 1, 0, -0.25, 0.85, 0, 0.35, 0.35, 0, 0.45];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4]);
  geo.computeVertexNormals();
  return geo;
}

/** A little pennant flag: a triangle standing up, attached to its pole at x = 0. */
function flagGeometry() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.5, 0, 0, -0.5, 0, 1, 0, 0], 3));
  geo.setIndex([0, 1, 2]);
  geo.computeVertexNormals();
  return geo;
}

/** Sky colours for a month: deeper at the top, the month's pale sky at the horizon. */
function paintSky(data: Uint8Array, rows: number, horizon: THREE.Color, top: THREE.Color, mix: THREE.Color) {
  for (let r = 0; r < rows; r += 1) {
    // Row 0 is the bottom of the screen. The horizon sits a little above the middle.
    const f = smooth(0.45, 1, r / (rows - 1));
    mix.copy(horizon).lerp(top, f);
    const c = mix.clone().convertLinearToSRGB();
    data[r * 4] = Math.round(c.r * 255);
    data[r * 4 + 1] = Math.round(c.g * 255);
    data[r * 4 + 2] = Math.round(c.b * 255);
    data[r * 4 + 3] = 255;
  }
}

function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Height of the ground: flat by the path, soft hills further out. */
export const groundY = (x: number, z: number): number => {
  const away = Math.abs(x - pathX(z));
  const hills = 1.4 * Math.sin(x * 0.17 + z * 0.07) + 1.1 * Math.sin(z * 0.12 - x * 0.05) + 1.8;
  return smooth(4.5, 15, away) * hills;
};

export interface World {
  scene: THREE.Scene;
  /**
   * Loads the forest around stop `t` and drops pieces far behind or ahead. Builds at most one
   * new piece per call, nearest first, unless `all` (used once, before the first picture).
   * Returns true while pieces are still missing.
   */
  focus: (t: number, all?: boolean) => boolean;
  /** Recolours the day stops (after a day is finished). */
  paintStops: () => void;
  /**
   * Animates the forest: the glowing ring on the next stop, swaying leaves, drifting clouds and
   * butterflies around `focus` (the stop the view is centred on; defaults to the next stop).
   */
  tick: (timeMs: number, focus?: number) => void;
  /**
   * Light mode, for slower phones: no butterflies or grass tufts, and the forest loaded less far
   * ahead (fewer pieces to draw). Turned on by the trail when frames take too long.
   */
  setLite: (on: boolean) => void;
  /** The sky colour at the horizon, as a CSS colour (for the cover shown while opening). */
  skyColour: () => string;
  dispose: () => void;
}

export function createWorld(options: {
  total: number;
  monthAt: (index: number) => number;
  statusOf: (index: number) => StopStatus;
  nextIndex: () => number;
  /** The month present waiting at stop `index`, if any (the last day of each month). */
  presentAt?: (index: number) => ToyModel | null;
  /**
   * The GL context uploads part of a buffer correctly (see `patchPartialUploads` in Trail3D):
   * a new piece of forest then sends only its own slots to the GPU.
   */
  partialUploads?: boolean;
}): World {
  const { total, monthAt, statusOf, nextIndex, presentAt, partialUploads = false } = options;
  let lite = false;
  let keepAhead = KEEP_AHEAD;
  const scene = new THREE.Scene();
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  // The sky: a soft gradient, drawn behind everything as a tiny picture made in code.
  const SKY_ROWS = 32;
  const skyData = new Uint8Array(SKY_ROWS * 4);
  const skyTexture = keep(new THREE.DataTexture(skyData, 1, SKY_ROWS, THREE.RGBAFormat));
  skyTexture.colorSpace = THREE.SRGBColorSpace;
  skyTexture.magFilter = THREE.LinearFilter;
  skyTexture.minFilter = THREE.LinearFilter;
  const sky = new THREE.Color(MONTH_PALETTES[1]!.sky);
  const skyTop = new THREE.Color();
  const skyMix = new THREE.Color();
  const setSky = (hex: string) => {
    sky.set(hex);
    skyTop.copy(sky).offsetHSL(0.02, 0.25, -0.17);
    paintSky(skyData, SKY_ROWS, sky, skyTop, skyMix);
    skyTexture.needsUpdate = true;
  };
  setSky(MONTH_PALETTES[1]!.sky);
  scene.background = skyTexture;
  scene.fog = new THREE.Fog(sky, 34, 92);
  const time = { value: 0 };

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#6E8B5A', 1.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF6E0', 1.6);
  sun.position.set(-6, 12, 8);
  scene.add(sun);
  scene.add(sun.target);

  // Shapes, shared by every tree of a kind.
  const g = {
    trunk: keep(new THREE.CylinderGeometry(0.14, 0.22, 1, 6)),
    cone: keep(new THREE.ConeGeometry(1, 1, 7)),
    ball: keep(new THREE.IcosahedronGeometry(1, 1)),
    bush: keep(new THREE.IcosahedronGeometry(1, 0)),
    rock: keep(new THREE.DodecahedronGeometry(1, 0)),
    petal: keep(new THREE.OctahedronGeometry(1, 0)),
    stem: keep(new THREE.CylinderGeometry(0.5, 0.6, 1, 6)),
    cap: keep(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)),
    // Lying flat on the ground already, so each shadow needs only a position and a size.
    shadow: keep(new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2)),
    stop: keep(new THREE.CylinderGeometry(1.1, 1.25, 0.32, 28)),
    ring: keep(new THREE.TorusGeometry(1.55, 0.13, 8, 32)),
    cloud: keep(new THREE.IcosahedronGeometry(1, 1)),
    tuft: keep(new THREE.ConeGeometry(1, 1, 3)),
    rim: keep(new THREE.CylinderGeometry(1.42, 1.5, 0.2, 28)),
    pole: keep(new THREE.CylinderGeometry(0.05, 0.06, 1, 5)),
    flag: keep(flagGeometry()),
    wing: keep(wingGeometry()),
  };

  // Per-chunk room for each kind of shape (a chunk has 24 rows of forest on each side).
  const batch = (geo: THREE.BufferGeometry, color: string | null, perSlot: number) =>
    new Batch(instanced(geo, color, perSlot * SLOTS), perSlot, partialUploads);
  const trunks = batch(g.trunk, TRUNK, 150);
  const cones = batch(g.cone, null, 290);
  const balls = batch(g.ball, null, 150);
  const bushes = batch(g.bush, null, 100);
  const rocks = batch(g.rock, ROCK, 150);
  const petals = batch(g.petal, null, 290);
  const stems = batch(g.stem, '#FFF4E0', 100);
  const caps = batch(g.cap, null, 100);
  const clouds = batch(g.cloud, '#FFFFFF', 30);
  const tufts = batch(g.tuft, null, 150);
  // Stops and their decorations are few: one slot holds all the loaded ones.
  const stops = new Batch(instanced(g.stop, null, 40), 40);
  const rims = new Batch(instanced(g.rim, '#E3D5B8', 40), 40);
  const poles = new Batch(instanced(g.pole, '#9A6B47', 40), 40);
  const flags = new Batch(instanced(g.flag, '#FF6B6B', 40), 40);
  (flags.mesh.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
  sway(cones.mesh.material as THREE.Material, time, 0.05);
  sway(balls.mesh.material as THREE.Material, time, 0.035);
  sway(bushes.mesh.material as THREE.Material, time, 0.04);
  sway(tufts.mesh.material as THREE.Material, time, 0.12);
  sway(flags.mesh.material as THREE.Material, time, 0.1);

  // Butterflies near the view: two wings each, flapping. Moved every frame, so few of them.
  const BUTTERFLIES = 6;
  const wingMaterial = keep(new THREE.MeshLambertMaterial({ color: '#FFFFFF', side: THREE.DoubleSide }));
  const wings = new THREE.InstancedMesh(g.wing, wingMaterial, BUTTERFLIES * 2);
  wings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  wings.frustumCulled = false;
  const BUTTERFLY_COLOURS = ['#FFC93C', '#F15BB5', '#5BC0EB', '#FF9F1C', '#9B5DE5', '#FFFFFF'];
  for (let k = 0; k < BUTTERFLIES * 2; k += 1)
    wings.setColorAt(k, new THREE.Color(BUTTERFLY_COLOURS[Math.floor(k / 2) % BUTTERFLY_COLOURS.length]));
  scene.add(wings);
  const flyer = new THREE.Object3D();
  const shadowMaterial = keep(
    new THREE.MeshBasicMaterial({ color: '#2B2D42', transparent: true, opacity: 0.16, depthWrite: false }),
  );
  const shadowMesh = new THREE.InstancedMesh(g.shadow, shadowMaterial, 240 * SLOTS);
  shadowMesh.frustumCulled = false;
  for (let k = 0; k < shadowMesh.count; k += 1) shadowMesh.setMatrixAt(k, HIDDEN);
  const shadows = new Batch(shadowMesh, 240, partialUploads);
  const forest = [trunks, cones, balls, bushes, rocks, petals, stems, caps, clouds, tufts, shadows];
  const markers = [stops, rims, poles, flags];
  for (const b of [...forest, ...markers]) {
    scene.add(b.mesh);
    disposables.push(b.mesh.geometry, b.mesh.material as THREE.Material);
  }

  const ringMaterial = keep(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const ring = new THREE.Mesh(g.ring, ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  /** A loaded piece of forest: its slot (trees, ground and path) and its present, if any. */
  interface Chunk {
    c: number;
    slot: number;
    group: THREE.Group;
    present: { index: number; present: Present } | null;
  }
  const chunks = new Map<number, Chunk>();
  const freeSlots = Array.from({ length: SLOTS }, (_, k) => k);
  const firstChunk = -1;
  const lastChunk = Math.floor((total - 1) / CHUNK_STOPS) + 1;

  // The ground and path of every loaded chunk are one mesh (one draw call instead of two per
  // chunk), split into a slot per chunk like the trees. Every chunk has the same number of
  // points, so the triangles are set up once; loading a chunk rewrites only its slot.
  const GROUND_COLS = 33; // 96 wide, in steps of 3
  const GROUND_ROWS = CHUNK_LENGTH / 2 + 1;
  const PATH_ROWS = CHUNK_LENGTH / 0.5 + 1;
  const GROUND_POINTS = GROUND_COLS * GROUND_ROWS;
  const LAND_POINTS = GROUND_POINTS + PATH_ROWS * 4;
  const landPositions = new Float32Array(LAND_POINTS * SLOTS * 3);
  const landColours = new Float32Array(LAND_POINTS * SLOTS * 3);
  const landIndex: number[] = [];
  for (let s = 0; s < SLOTS; s += 1) {
    const base = s * LAND_POINTS;
    // Ground rows run from the far end towards the viewer; each quad faces up.
    for (let r = 0; r < GROUND_ROWS - 1; r += 1)
      for (let ix = 0; ix < GROUND_COLS - 1; ix += 1) {
        const a = base + r * GROUND_COLS + ix;
        const b = a + GROUND_COLS;
        landIndex.push(a, b, a + 1, a + 1, b, b + 1);
      }
    // The path: a ribbon of four points across (edge, sand, sand, edge) per row.
    const p = base + GROUND_POINTS;
    for (let r = 1; r < PATH_ROWS; r += 1) {
      const a = p + (r - 1) * 4;
      const b = p + r * 4;
      for (let k = 0; k < 3; k += 1) landIndex.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k);
    }
  }
  const landGeometry = keep(new THREE.BufferGeometry());
  const landPos = new THREE.BufferAttribute(landPositions, 3).setUsage(THREE.DynamicDrawUsage);
  const landCol = new THREE.BufferAttribute(landColours, 3).setUsage(THREE.DynamicDrawUsage);
  landGeometry.setAttribute('position', landPos);
  landGeometry.setAttribute('color', landCol);
  landGeometry.setIndex(landIndex);
  // Flat shading works out each face's light on the graphics chip, so no normals are needed.
  const landMaterial = keep(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  const land = new THREE.Mesh(landGeometry, landMaterial);
  land.frustumCulled = false;
  scene.add(land);
  let skyMonth = 0;

  const colour = new THREE.Color();
  // Colours by hex, parsed once: parsing a colour string is slow, and a chunk needs thousands.
  const parsed = new Map<string, THREE.Color>();
  const hexColour = (hex: string) => {
    let c = parsed.get(hex);
    if (!c) {
      c = new THREE.Color(hex);
      parsed.set(hex, c);
    }
    return c;
  };
  const pick = <T,>(list: readonly T[], r: number): T => list[Math.floor(r * list.length) % list.length]!;
  const paletteAt = (z: number) => MONTH_PALETTES[monthAt(clamp(Math.round(-z / SPACING), 0, total - 1))] ?? MONTH_PALETTES[1]!;

  /** Ground colour at a point, blended across month borders so the change is soft. */
  const groundColour = (z: number, out: THREE.Color, grassy: number) => {
    const i = -z / SPACING;
    const a = MONTH_PALETTES[monthAt(clamp(Math.floor(i), 0, total - 1))] ?? MONTH_PALETTES[1]!;
    const b = MONTH_PALETTES[monthAt(clamp(Math.floor(i) + 1, 0, total - 1))] ?? a;
    const f = i - Math.floor(i);
    out.copy(hexColour(a.ground)).lerp(hexColour(b.ground), f);
    return out.lerp(hexColour(a.grass), grassy);
  };

  /** Marks a land slot for upload (only that slot, when the context can do partial uploads). */
  function markLand(slot: number, colours: boolean) {
    const from = slot * LAND_POINTS * 3;
    if (partialUploads) {
      landPos.addUpdateRange(from, LAND_POINTS * 3);
      if (colours) landCol.addUpdateRange(from, LAND_POINTS * 3);
    }
    landPos.needsUpdate = true;
    if (colours) landCol.needsUpdate = true;
  }

  /** Writes the ground (soft hills, flat by the path) and the path of chunk slot `slot`. */
  function writeLand(slot: number, z0: number) {
    const z1 = z0 - CHUNK_LENGTH;
    let v = slot * LAND_POINTS * 3;
    const put = (x: number, y: number, z: number, c: THREE.Color) => {
      landPositions[v] = x;
      landPositions[v + 1] = y;
      landPositions[v + 2] = z;
      landColours[v] = c.r;
      landColours[v + 1] = c.g;
      landColours[v + 2] = c.b;
      v += 3;
    };
    for (let r = 0; r < GROUND_ROWS; r += 1) {
      const z = z1 + r * 2;
      for (let ix = 0; ix < GROUND_COLS; ix += 1) {
        const x = -48 + ix * 3;
        const grassy = 0.5 + 0.5 * Math.sin(x * 0.9 + z * 1.3) * Math.sin(z * 0.4 - x * 0.2);
        put(x, groundY(x, z), z, groundColour(z, colour, grassy * 0.8));
      }
    }
    const across = [-PATH_HALF_WIDTH - 0.25, -PATH_HALF_WIDTH, PATH_HALF_WIDTH, PATH_HALF_WIDTH + 0.25];
    for (let r = 0; r < PATH_ROWS; r += 1) {
      const z = z0 - r * 0.5;
      const x = pathX(z);
      const dx = (pathX(z - 0.1) - pathX(z + 0.1)) / 0.2; // slope, to keep the width even on bends
      const nx = 1 / Math.sqrt(1 + dx * dx);
      const nz = dx * nx;
      across.forEach((w, k) => put(x + w * nx, 0.05, z + w * nz, k === 0 || k === 3 ? PATH_EDGE : PATH_COLOUR));
    }
    markLand(slot, true);
  }

  /** Hides a land slot: all its points at one spot, so its triangles have no size. */
  function clearLand(slot: number) {
    landPositions.fill(0, slot * LAND_POINTS * 3, (slot + 1) * LAND_POINTS * 3);
    markLand(slot, false);
  }

  function placeTree(x: number, z: number, r: () => number, pal: Palette) {
    const y = groundY(x, z);
    const h = 2.2 + r() * 2.6;
    const leaf = colour.copy(hexColour(pick(pal.leaves, r()))).offsetHSL(0, 0, (r() - 0.5) * 0.08).clone();
    if (r() < 0.55) {
      // Pine: a trunk and two cones.
      trunks.add(x, y + h * 0.18, z, 1.4, h * 0.36, 1.4);
      cones.add(x, y + h * 0.55, z, h * 0.42, h * 0.55, h * 0.42, r() * 6, leaf);
      cones.add(x, y + h * 0.85, z, h * 0.3, h * 0.42, h * 0.3, r() * 6, leaf);
    } else {
      // Round tree: a trunk and a big soft ball of leaves.
      trunks.add(x, y + h * 0.25, z, 1.6, h * 0.5, 1.6);
      balls.add(x, y + h * 0.68, z, h * 0.38, h * 0.34, h * 0.38, r() * 6, leaf);
    }
    shadows.add(x, y + 0.03, z, h * 0.42, 1, h * 0.42);
  }

  function placeSmall(x: number, z: number, r: () => number, pal: Palette) {
    const y = groundY(x, z);
    const kind = r();
    if (kind < 0.36) {
      const s = 0.5 + r() * 0.6;
      bushes.add(x, y + s * 0.5, z, s * 1.2, s, s * 1.2, r() * 6, colour.copy(hexColour(pick(pal.leaves, r()))).offsetHSL(0, 0.05, 0.04).clone());
      shadows.add(x, y + 0.03, z, s * 1.2, 1, s * 1.2);
    } else if (kind < 0.72) {
      // A little clump of three flowers.
      const c = colour.copy(hexColour(pick(pal.flowers, r()))).clone();
      for (let k = 0; k < 3; k += 1)
        petals.add(x + (r() - 0.5) * 0.7, y + 0.22, z + (r() - 0.5) * 0.7, 0.16, 0.16, 0.16, r() * 6, c);
    } else if (kind < 0.88) {
      const s = 0.3 + r() * 0.5;
      rocks.add(x, y + s * 0.4, z, s, s * 0.75, s, r() * 6);
    } else {
      const s = 0.25 + r() * 0.2;
      stems.add(x, y + s * 0.6, z, s * 0.5, s * 1.2, s * 0.5);
      caps.add(x, y + s * 1.15, z, s * 1.1, s * 0.8, s * 1.1, 0, colour.copy(hexColour(r() < 0.6 ? '#FF6B6B' : '#FF9F1C')).clone());
    }
  }

  /** Paints the stones of every loaded chunk, with a flag beside each finished day. */
  function paintStops() {
    for (const b of markers) b.begin(0);
    for (const chunk of chunks.values()) {
      for (let i = chunk.c * CHUNK_STOPS; i < (chunk.c + 1) * CHUNK_STOPS; i += 1) {
        if (i < 0 || i >= total) continue;
        const z = dayZ(i);
        const x = pathX(z);
        const status = statusOf(i);
        stops.add(x, 0.18, z, 1, 1, 1, 0, colour.copy(hexColour(STOP_COLOUR[status])).clone());
        rims.add(x, 0.1, z, 1, 1, 1);
        if (status === 'done') {
          const fx = x - labelSide(i) * 1.25;
          poles.add(fx, 0.9, z - 0.2, 1, 1.8, 1);
          flags.add(fx, 1.5, z - 0.2, 0.7, 0.55, 1, labelSide(i) > 0 ? Math.PI : 0);
        }
      }
      // The present goes once its day is finished: the toy is in Memories now.
      if (chunk.present) chunk.present.present.group.visible = statusOf(chunk.present.index) !== 'done';
    }
    for (const b of markers) {
      b.end();
      b.flush();
    }
  }

  /** Builds chunk `c` into a free slot: ground, path, trees, flowers, clouds and the present. */
  function loadChunk(c: number) {
    const slot = freeSlots.pop();
    if (slot === undefined) return;
    const z0 = chunkTop(c);
    const z1 = z0 - CHUNK_LENGTH;
    const group = new THREE.Group();
    writeLand(slot, z0);
    for (const b of forest) b.begin(slot);
    for (let z = z0; z > z1; z -= 1) {
      const pal = paletteAt(z);
      for (const side of [-1, 1] as const) {
        const r = seeded(z * 7 + (side > 0 ? 3 : 0) + 100000);
        const px = pathX(z);
        // Near the path: a few bushes, flowers, rocks and mushrooms (kept sparse so the stones
        // and the buddy stand out).
        if (r() < 0.45) placeSmall(px + side * (PATH_HALF_WIDTH + 1.2 + r() * 3), z + r(), r, pal);
        // A thick wood further out, thinning towards the hills.
        const trees = 2 + Math.floor(r() * 2);
        for (let k = 0; k < trees; k += 1) {
          const out = PATH_HALF_WIDTH + 3.2 + Math.pow(r(), 0.8) * 26;
          placeTree(px + side * out, z + r(), r, pal);
        }
        if (r() < 0.25) placeSmall(px + side * (6 + r() * 14), z + r(), r, pal);
        // Grass tufts all over, thicker near the path.
        const tuftColour = colour.copy(hexColour(pal.grass)).offsetHSL(0, 0.04, -0.08).clone();
        for (let k = 0; k < 3; k += 1) {
          const tx = px + side * (PATH_HALF_WIDTH + 0.5 + Math.pow(r(), 1.6) * 20);
          const tz = z + r();
          const s = 0.16 + r() * 0.14;
          tufts.add(tx, groundY(tx, tz) + s * 0.45, tz, s * 0.6, s * 1.6, s * 0.6, r() * 6, tuftColour);
        }
        // Pebbles lining the edge of the path.
        if (r() < 0.45) {
          const s = 0.1 + r() * 0.12;
          rocks.add(px + side * (PATH_HALF_WIDTH + 0.3 + r() * 0.3), s * 0.3, z + r(), s, s * 0.6, s, r() * 6);
        }
      }
      // Clouds, high and far.
      const rc = seeded(z * 13 + 5);
      if (rc() < 0.05) {
        const cx = (rc() - 0.5) * 70;
        const cy = 14 + rc() * 6;
        for (let k = 0; k < 3; k += 1)
          clouds.add(cx + k * 1.6 - 1.6, cy + (k === 1 ? 0.7 : 0), z, 1.6 + rc(), 1.1, 1.3);
      }
    }
    for (const b of forest) {
      b.end();
      b.flush();
    }
    // The month present, on the last day of a month.
    let present: Chunk['present'] = null;
    for (let i = c * CHUNK_STOPS; i < (c + 1) * CHUNK_STOPS && presentAt; i += 1) {
      const model = i >= 0 && i < total ? presentAt(i) : null;
      if (!model) continue;
      const z = dayZ(i);
      const made = createPresent(model, pathX(z) + labelSide(i) * 2.7, z + 0.3);
      group.add(made.group);
      present = { index: i, present: made };
    }
    scene.add(group);
    chunks.set(c, { c, slot, group, present });
  }

  function unloadChunk(chunk: Chunk) {
    scene.remove(chunk.group);
    clearLand(chunk.slot);
    chunk.present?.present.dispose();
    for (const b of forest) {
      b.clear(chunk.slot);
      b.flush();
    }
    freeSlots.push(chunk.slot);
    chunks.delete(chunk.c);
  }

  function focus(t: number, all = false): boolean {
    const from = clamp(Math.floor((t - KEEP_BEHIND) / CHUNK_STOPS), firstChunk, lastChunk);
    const to = clamp(Math.floor((t + keepAhead) / CHUNK_STOPS), firstChunk, lastChunk);
    let changed = false;
    for (const chunk of [...chunks.values()])
      if (chunk.c < from || chunk.c > to) {
        unloadChunk(chunk);
        changed = true;
      }
    const missing: number[] = [];
    for (let c = from; c <= to; c += 1) if (!chunks.has(c)) missing.push(c);
    // Nearest first, so the part on screen is never the one still waiting.
    missing.sort((a, b) => Math.abs(a * CHUNK_STOPS + 2 - t) - Math.abs(b * CHUNK_STOPS + 2 - t));
    for (const c of all ? missing : missing.slice(0, 1)) {
      loadChunk(c);
      changed = true;
    }
    if (changed) paintStops();
    // The sky follows the month the child is looking at.
    const month = monthAt(clamp(Math.round(t), 0, total - 1));
    if (month !== skyMonth) {
      skyMonth = month;
      setSky((MONTH_PALETTES[month] ?? MONTH_PALETTES[1]!).sky);
      (scene.fog as THREE.Fog).color.copy(sky);
    }
    return missing.length > (all ? missing.length : 1);
  }

  function tick(timeMs: number, focus?: number) {
    const seconds = timeMs / 1000;
    time.value = seconds % 10000;
    // Clouds drift slowly to one side and back.
    clouds.mesh.position.x = Math.sin(seconds / 40) * 8;
    // Butterflies loop around the path just ahead of the view.
    const at = focus ?? nextIndex();
    for (let k = 0; k < (lite ? 0 : BUTTERFLIES); k += 1) {
      const phase = k * 1.7;
      const bz = dayZ(at + 0.6 + k * 0.55) + Math.sin(seconds * 0.35 + phase) * 2.2;
      const side = k % 2 === 0 ? 1 : -1;
      const bx = pathX(bz) + side * (2.4 + 1.6 * Math.sin(seconds * 0.5 + phase));
      const by = 1.1 + 0.5 * Math.sin(seconds * 1.1 + phase) + groundY(bx, bz);
      const heading = Math.atan2(Math.cos(seconds * 0.5 + phase) * side, Math.cos(seconds * 0.35 + phase));
      const flap = 0.15 + 0.9 * Math.abs(Math.sin(seconds * 9 + phase));
      for (const w of [1, -1]) {
        flyer.position.set(bx, by, bz);
        flyer.rotation.set(0, heading, w * flap, 'YXZ');
        flyer.scale.set(w * 0.5, 0.5, 0.5);
        flyer.updateMatrix();
        wings.setMatrixAt(k * 2 + (w > 0 ? 0 : 1), flyer.matrix);
      }
    }
    if (!lite) wings.instanceMatrix.needsUpdate = true;
    const i = nextIndex();
    const z = dayZ(i);
    ring.position.set(pathX(z), 0.4 + Math.sin(timeMs / 300) * 0.08, z);
    const s = 1 + Math.sin(timeMs / 400) * 0.06;
    ring.scale.set(s, s, s);
    ring.visible = i >= 0 && i < total;
    for (const chunk of chunks.values()) chunk.present?.present.update(timeMs);
  }

  return {
    scene,
    focus,
    paintStops,
    tick,
    setLite: (on: boolean) => {
      lite = on;
      wings.visible = !on;
      tufts.mesh.visible = !on;
      keepAhead = on ? KEEP_AHEAD_LITE : KEEP_AHEAD;
      const fog = scene.fog as THREE.Fog;
      fog.near = on ? 26 : 34;
      fog.far = on ? 70 : 92;
    },
    skyColour: () => `#${sky.getHexString()}`,
    dispose: () => {
      for (const chunk of [...chunks.values()]) unloadChunk(chunk);
      disposables.forEach((d) => d.dispose());
    },
  };
}
