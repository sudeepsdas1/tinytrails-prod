import * as THREE from 'three';
import { PATH_HALF_WIDTH, SPACING, clamp, dayZ, labelSide, pathX, seeded } from './path';

/**
 * The 3D forest, built only from simple shapes in code (no model files, no pictures), in the
 * flat-shaded, rounded, friendly style of docs/ART_STYLE.md. Only a window of days around the
 * camera is built at a time; `build` moves the window as the child walks.
 */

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

const MAX_ITEMS = 2600;

function instanced(geometry: THREE.BufferGeometry, color: string | null, count: number) {
  const material = new THREE.MeshLambertMaterial({
    color: color ?? '#FFFFFF',
    flatShading: true,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (!color) mesh.setColorAt(0, new THREE.Color('#FFFFFF'));
  mesh.count = 0;
  mesh.frustumCulled = false;
  return mesh;
}

/** Collects instance transforms, then writes them to a mesh in one go. */
class Batch {
  n = 0;
  constructor(public mesh: THREE.InstancedMesh) {}
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, rotY = 0, color?: THREE.Color) {
    if (this.n >= this.mesh.instanceMatrix.count) return;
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
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.n = 0;
  }
}

/**
 * Makes leaves sway in the breeze on the graphics chip: the top of each shape moves a little,
 * its base stays put, and every tree moves at its own phase. Costs nothing on the JS side.
 */
function sway(material: THREE.Material, time: { value: number }, amount: number) {
  const a = amount.toFixed(3);
  const b = (amount * 0.6).toFixed(3);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader =
      'uniform float uTime;\n' +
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
          `transformed.x += sin(uTime * 1.6 + swayPhase) * ${a} * swayLift;`,
          `transformed.z += cos(uTime * 1.3 + swayPhase) * ${b} * swayLift;`,
        ].join('\n'),
      );
  };
  // Without this, materials with different amounts would share one compiled program.
  material.customProgramCacheKey = () => `sway-${a}`;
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
  /** Rebuilds the forest for stops `from` to `to` (indexes, 0 = day 1). */
  build: (from: number, to: number) => void;
  /** Recolours the day stops (after a day is finished). */
  paintStops: () => void;
  /**
   * Animates the forest: the glowing ring on the next stop, swaying leaves, drifting clouds and
   * butterflies around `focus` (the stop the view is centred on; defaults to the next stop).
   */
  tick: (timeMs: number, focus?: number) => void;
  dispose: () => void;
}

export function createWorld(options: {
  total: number;
  monthAt: (index: number) => number;
  statusOf: (index: number) => StopStatus;
  nextIndex: () => number;
}): World {
  const { total, monthAt, statusOf, nextIndex } = options;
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
    shadow: keep(new THREE.CircleGeometry(1, 12)),
    stop: keep(new THREE.CylinderGeometry(1.1, 1.25, 0.32, 28)),
    ring: keep(new THREE.TorusGeometry(1.55, 0.13, 8, 32)),
    cloud: keep(new THREE.IcosahedronGeometry(1, 1)),
    tuft: keep(new THREE.ConeGeometry(1, 1, 3)),
    rim: keep(new THREE.CylinderGeometry(1.42, 1.5, 0.2, 28)),
    pole: keep(new THREE.CylinderGeometry(0.05, 0.06, 1, 5)),
    flag: keep(flagGeometry()),
    wing: keep(wingGeometry()),
  };

  const trunks = new Batch(instanced(g.trunk, TRUNK, MAX_ITEMS));
  const cones = new Batch(instanced(g.cone, null, MAX_ITEMS * 2));
  const balls = new Batch(instanced(g.ball, null, MAX_ITEMS));
  const bushes = new Batch(instanced(g.bush, null, MAX_ITEMS));
  const rocks = new Batch(instanced(g.rock, ROCK, MAX_ITEMS / 2));
  const petals = new Batch(instanced(g.petal, null, MAX_ITEMS));
  const stems = new Batch(instanced(g.stem, '#FFF4E0', MAX_ITEMS / 4));
  const caps = new Batch(instanced(g.cap, null, MAX_ITEMS / 4));
  const clouds = new Batch(instanced(g.cloud, '#FFFFFF', 400));
  const stops = new Batch(instanced(g.stop, null, 120));
  const rims = new Batch(instanced(g.rim, '#E3D5B8', 120));
  const tufts = new Batch(instanced(g.tuft, null, MAX_ITEMS * 2));
  const poles = new Batch(instanced(g.pole, '#9A6B47', 120));
  const flags = new Batch(instanced(g.flag, '#FF6B6B', 120));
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
  const shadowMesh = new THREE.InstancedMesh(g.shadow, shadowMaterial, MAX_ITEMS);
  shadowMesh.frustumCulled = false;
  shadowMesh.count = 0;
  const shadows = new Batch(shadowMesh);
  for (const b of [trunks, cones, balls, bushes, rocks, petals, stems, caps, clouds, stops, rims, tufts, poles, flags, shadows]) {
    scene.add(b.mesh);
    disposables.push(b.mesh.geometry, b.mesh.material as THREE.Material);
  }
  shadowMesh.rotation.x = 0; // shadows are laid flat per instance below

  const ringMaterial = keep(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
  const ring = new THREE.Mesh(g.ring, ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  let ground: THREE.Mesh | null = null;
  let path: THREE.Mesh | null = null;
  let built = { from: 0, to: -1 };

  const colour = new THREE.Color();
  const tmp = new THREE.Color();
  const pick = <T,>(list: readonly T[], r: number): T => list[Math.floor(r * list.length) % list.length]!;
  const paletteAt = (z: number) => MONTH_PALETTES[monthAt(clamp(Math.round(-z / SPACING), 0, total - 1))] ?? MONTH_PALETTES[1]!;

  /** Ground colour at a point, blended across month borders so the change is soft. */
  const groundColour = (z: number, out: THREE.Color, grassy: number) => {
    const i = -z / SPACING;
    const a = MONTH_PALETTES[monthAt(clamp(Math.floor(i), 0, total - 1))] ?? MONTH_PALETTES[1]!;
    const b = MONTH_PALETTES[monthAt(clamp(Math.floor(i) + 1, 0, total - 1))] ?? a;
    const f = i - Math.floor(i);
    out.set(a.ground).lerp(tmp.set(b.ground), f);
    return out.lerp(tmp.set(a.grass), grassy);
  };

  function buildGround(z0: number, z1: number) {
    if (ground) {
      scene.remove(ground);
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
    }
    const length = z0 - z1;
    const geo = new THREE.PlaneGeometry(120, length, 48, Math.ceil(length / 2));
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, (z0 + z1) / 2);
    const pos = geo.attributes.position!;
    const cols = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v += 1) {
      const x = pos.getX(v);
      const z = pos.getZ(v);
      pos.setY(v, groundY(x, z));
      const grassy = 0.5 + 0.5 * Math.sin(x * 0.9 + z * 1.3) * Math.sin(z * 0.4 - x * 0.2);
      groundColour(z, colour, grassy * 0.8);
      cols[v * 3] = colour.r;
      cols[v * 3 + 1] = colour.g;
      cols[v * 3 + 2] = colour.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    ground = new THREE.Mesh(
      geo,
      new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    );
    scene.add(ground);
  }

  function buildPath(z0: number, z1: number) {
    if (path) {
      scene.remove(path);
      path.geometry.dispose();
      (path.material as THREE.Material).dispose();
    }
    // A ribbon of quads along the wavy line: an edge strip, the sandy middle, an edge strip.
    const across = [-PATH_HALF_WIDTH - 0.25, -PATH_HALF_WIDTH, PATH_HALF_WIDTH, PATH_HALF_WIDTH + 0.25];
    const rows = Math.ceil((z0 - z1) / 0.5) + 1;
    const verts: number[] = [];
    const cols: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r < rows; r += 1) {
      const z = z0 - r * 0.5;
      const x = pathX(z);
      const dx = (pathX(z - 0.1) - pathX(z + 0.1)) / 0.2; // slope, to keep the width even on bends
      const nx = 1 / Math.sqrt(1 + dx * dx);
      const nz = dx * nx;
      across.forEach((w, k) => {
        verts.push(x + w * nx, 0.05, z + w * nz);
        const c = k === 0 || k === 3 ? PATH_EDGE : PATH_COLOUR;
        cols.push(c.r, c.g, c.b);
      });
      if (r > 0) {
        const a = (r - 1) * 4;
        const b = r * 4;
        for (let k = 0; k < 3; k += 1) idx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k); // counter-clockwise from above, so the path faces up
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    path = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
    scene.add(path);
  }

  function placeTree(x: number, z: number, r: () => number, pal: Palette) {
    const y = groundY(x, z);
    const h = 2.2 + r() * 2.6;
    const leaf = colour.set(pick(pal.leaves, r())).offsetHSL(0, 0, (r() - 0.5) * 0.08).clone();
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
      bushes.add(x, y + s * 0.5, z, s * 1.2, s, s * 1.2, r() * 6, colour.set(pick(pal.leaves, r())).offsetHSL(0, 0.05, 0.04).clone());
      shadows.add(x, y + 0.03, z, s * 1.2, 1, s * 1.2);
    } else if (kind < 0.72) {
      // A little clump of three flowers.
      const c = colour.set(pick(pal.flowers, r())).clone();
      for (let k = 0; k < 3; k += 1)
        petals.add(x + (r() - 0.5) * 0.7, y + 0.22, z + (r() - 0.5) * 0.7, 0.16, 0.16, 0.16, r() * 6, c);
    } else if (kind < 0.88) {
      const s = 0.3 + r() * 0.5;
      rocks.add(x, y + s * 0.4, z, s, s * 0.75, s, r() * 6);
    } else {
      const s = 0.25 + r() * 0.2;
      stems.add(x, y + s * 0.6, z, s * 0.5, s * 1.2, s * 0.5);
      caps.add(x, y + s * 1.15, z, s * 1.1, s * 0.8, s * 1.1, 0, colour.set(r() < 0.6 ? '#FF6B6B' : '#FF9F1C').clone());
    }
  }

  function paintStops() {
    const { from, to } = built;
    for (let i = from; i <= to; i += 1) {
      const z = dayZ(i);
      const x = pathX(z);
      const status = statusOf(i);
      stops.add(x, 0.18, z, 1, 1, 1, 0, colour.set(STOP_COLOUR[status]).clone());
      rims.add(x, 0.1, z, 1, 1, 1);
      if (status === 'done') {
        // A little flag beside every finished day, on the far side from the label.
        const fx = x - labelSide(i) * 1.25;
        poles.add(fx, 0.9, z - 0.2, 1, 1.8, 1);
        flags.add(fx, 1.5, z - 0.2, 0.7, 0.55, 1, labelSide(i) > 0 ? Math.PI : 0);
      }
    }
    for (const b of [stops, rims, poles, flags]) b.flush();
  }

  function build(fromIndex: number, toIndex: number) {
    const from = clamp(Math.floor(fromIndex), 0, total - 1);
    const to = clamp(Math.ceil(toIndex), 0, total - 1);
    built = { from, to };
    const z0 = dayZ(from) + SPACING * 3;
    const z1 = dayZ(to) - SPACING * 6;
    buildGround(z0, z1);
    buildPath(z0, z1);
    for (let z = Math.floor(z0); z > z1; z -= 1) {
      const pal = paletteAt(z);
      for (const side of [-1, 1] as const) {
        const r = seeded(z * 7 + (side > 0 ? 3 : 0) + 100000);
        const px = pathX(z);
        // Near the path: bushes, flowers, rocks and mushrooms.
        // (Kept sparse so the stones and the buddy stand out.)
        if (r() < 0.45) placeSmall(px + side * (PATH_HALF_WIDTH + 1.2 + r() * 3), z + r(), r, pal);
        // A thick wood further out, thinning towards the hills.
        const trees = 2 + Math.floor(r() * 2);
        for (let k = 0; k < trees; k += 1) {
          const out = PATH_HALF_WIDTH + 3.2 + Math.pow(r(), 0.8) * 26;
          placeTree(px + side * out, z + r(), r, pal);
        }
        if (r() < 0.25) placeSmall(px + side * (6 + r() * 14), z + r(), r, pal);
        // Grass tufts all over, thicker near the path.
        const tuftColour = colour.set(pal.grass).offsetHSL(0, 0.04, -0.08).clone();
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
    for (const b of [trunks, cones, balls, bushes, rocks, petals, stems, caps, clouds, tufts, shadows]) b.flush();
    // Flat shadows: the circle is drawn in the XY plane, so turn each one to lie on the ground.
    const m = new THREE.Matrix4();
    const flat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    for (let k = 0; k < shadowMesh.count; k += 1) {
      shadowMesh.getMatrixAt(k, m);
      m.multiply(flat);
      shadowMesh.setMatrixAt(k, m);
    }
    shadowMesh.instanceMatrix.needsUpdate = true;
    paintStops();
    // The sky follows the month in the middle of the window.
    const mid = paletteAt(dayZ((from + to) / 2));
    setSky(mid.sky);
    (scene.fog as THREE.Fog).color.copy(sky);
  }

  function tick(timeMs: number, focus?: number) {
    const seconds = timeMs / 1000;
    time.value = seconds % 10000;
    // Clouds drift slowly to one side and back.
    clouds.mesh.position.x = Math.sin(seconds / 40) * 8;
    // Butterflies loop around the path just ahead of the view.
    const at = focus ?? nextIndex();
    for (let k = 0; k < BUTTERFLIES; k += 1) {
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
    wings.instanceMatrix.needsUpdate = true;
    const i = nextIndex();
    const z = dayZ(i);
    ring.position.set(pathX(z), 0.4 + Math.sin(timeMs / 300) * 0.08, z);
    const s = 1 + Math.sin(timeMs / 400) * 0.06;
    ring.scale.set(s, s, s);
    ring.visible = i >= 0 && i < total;
  }

  return {
    scene,
    build,
    paintStops,
    tick,
    dispose: () => {
      if (ground) ground.geometry.dispose();
      if (path) path.geometry.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
