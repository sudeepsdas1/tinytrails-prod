// A small toolkit for building soft, rounded, toy-like models out of three.js primitives.
// three.js is passed in (the app and the render tool each bring their own copy).
import type * as THREE_NS from 'three';

export type Three = typeof THREE_NS;
/** 'render': rich materials and smooth curves for pre-rendered art; 'realtime': light enough for a phone. */
export type Quality = 'render' | 'realtime';

export interface MatOpts {
  /** 0 to 1: how shiny (clearcoat when rendering). Default 0.5. */
  gloss?: number;
  metal?: number;
  rough?: number;
  opacity?: number;
  doubleSide?: boolean;
}

type V3 = [number, number, number];

export class Kit {
  private mats = new Map<string, THREE_NS.Material>();
  readonly seg: { round: number; tube: number; curve: number; bevel: number };

  constructor(
    readonly T: Three,
    readonly quality: Quality,
  ) {
    this.seg = quality === 'render' ? { round: 40, tube: 14, curve: 10, bevel: 5 } : { round: 18, tube: 8, curve: 5, bevel: 2 };
  }

  mat(colour: string, o: MatOpts = {}): THREE_NS.Material {
    const key = `${colour}|${o.gloss ?? ''}|${o.metal ?? ''}|${o.rough ?? ''}|${o.opacity ?? ''}|${o.doubleSide ? 1 : 0}`;
    const hit = this.mats.get(key);
    if (hit) return hit;
    const T = this.T;
    const gloss = o.gloss ?? 0.5;
    const common = {
      color: new T.Color(colour),
      metalness: o.metal ?? 0,
      roughness: o.rough ?? 0.5 - gloss * 0.25,
      transparent: o.opacity !== undefined,
      opacity: o.opacity ?? 1,
      side: o.doubleSide ? T.DoubleSide : T.FrontSide,
    };
    const m =
      this.quality === 'render'
        ? new T.MeshPhysicalMaterial({ ...common, clearcoat: gloss, clearcoatRoughness: 0.25 })
        : new T.MeshStandardMaterial(common);
    if (o.opacity !== undefined) m.depthWrite = false;
    this.mats.set(key, m);
    return m;
  }

  mesh(geo: THREE_NS.BufferGeometry, colour: string, o?: MatOpts): THREE_NS.Mesh {
    return new this.T.Mesh(geo, this.mat(colour, o));
  }

  /** Adds `child` to `parent` at a position, rotation (radians) and scale. Returns the child. */
  put<O extends THREE_NS.Object3D>(parent: THREE_NS.Object3D, child: O, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale?: V3 | number): O {
    child.position.set(...pos);
    child.rotation.set(...rot);
    if (scale !== undefined) typeof scale === 'number' ? child.scale.setScalar(scale) : child.scale.set(...scale);
    parent.add(child);
    return child;
  }

  group(): THREE_NS.Group {
    return new this.T.Group();
  }

  sphere(r: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    return this.mesh(new this.T.SphereGeometry(r, this.seg.round, Math.round(this.seg.round * 0.7)), colour, o);
  }

  /** A slice of a sphere (for striped balls and domes). */
  sphereSlice(r: number, colour: string, phiStart: number, phiLength: number, thetaStart = 0, thetaLength = Math.PI, o?: MatOpts) {
    return this.mesh(
      new this.T.SphereGeometry(r, Math.max(6, Math.round((this.seg.round * phiLength) / (Math.PI * 2))), Math.round(this.seg.round * 0.7), phiStart, phiLength, thetaStart, thetaLength),
      colour,
      o,
    );
  }

  cyl(rTop: number, rBottom: number, h: number, colour: string, o?: MatOpts & { open?: boolean }): THREE_NS.Mesh {
    return this.mesh(new this.T.CylinderGeometry(rTop, rBottom, h, this.seg.round, 1, o?.open ?? false), colour, o);
  }

  capsule(r: number, len: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    return this.mesh(new this.T.CapsuleGeometry(r, len, Math.max(3, this.seg.bevel * 2), this.seg.round), colour, o);
  }

  torus(r: number, tube: number, colour: string, arc = Math.PI * 2, o?: MatOpts): THREE_NS.Mesh {
    return this.mesh(new this.T.TorusGeometry(r, tube, this.seg.tube, this.seg.round * 2, arc), colour, o);
  }

  cone(r: number, h: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    return this.mesh(new this.T.ConeGeometry(r, h, this.seg.round), colour, o);
  }

  /** A box with soft rounded edges (an extruded rounded rectangle with a bevel). */
  box(w: number, h: number, d: number, r: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    const T = this.T;
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
    const iw = w - 2 * rr;
    const ih = h - 2 * rr;
    const s = new T.Shape();
    const c = Math.min(rr, iw / 2, ih / 2) * 0.6;
    s.moveTo(-iw / 2 + c, -ih / 2);
    s.lineTo(iw / 2 - c, -ih / 2);
    s.quadraticCurveTo(iw / 2, -ih / 2, iw / 2, -ih / 2 + c);
    s.lineTo(iw / 2, ih / 2 - c);
    s.quadraticCurveTo(iw / 2, ih / 2, iw / 2 - c, ih / 2);
    s.lineTo(-iw / 2 + c, ih / 2);
    s.quadraticCurveTo(-iw / 2, ih / 2, -iw / 2, ih / 2 - c);
    s.lineTo(-iw / 2, -ih / 2 + c);
    s.quadraticCurveTo(-iw / 2, -ih / 2, -iw / 2 + c, -ih / 2);
    const geo = new T.ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - 2 * rr),
      bevelEnabled: true,
      bevelThickness: rr,
      bevelSize: rr,
      bevelSegments: this.seg.bevel,
      curveSegments: this.seg.curve,
    });
    geo.translate(0, 0, -(d - 2 * rr) / 2);
    return this.mesh(geo, colour, o);
  }

  /** A puffy star (for wands and sparkles). */
  star(outer: number, inner: number, depth: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    const T = this.T;
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const geo = new T.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.9,
      bevelSize: outer * 0.18,
      bevelSegments: this.seg.bevel + 1,
      curveSegments: 2,
    });
    geo.center();
    return this.mesh(geo, colour, o);
  }

  /** A smooth tube along points (trunks, tails, handles). */
  tube(points: V3[], radius: number, colour: string, o?: MatOpts): THREE_NS.Mesh {
    const T = this.T;
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    return this.mesh(new T.TubeGeometry(curve, this.seg.round, radius, this.seg.tube, false), colour, o);
  }

  /** Two friendly eyes with a shine, centred at (0, 0, 0) facing +z, `gap` apart. */
  eyes(parent: THREE_NS.Object3D, pos: V3, gap: number, size: number): void {
    for (const side of [-1, 1]) {
      const e = this.put(parent, this.sphere(size, '#2B2D42', { gloss: 0.9 }), [pos[0] + side * gap / 2, pos[1], pos[2]], [0, 0, 0], [1, 1.15, 0.7]);
      this.put(e, this.sphere(size * 0.32, '#FFFFFF', { gloss: 0 }), [size * 0.3, size * 0.35, size * 0.7]);
    }
  }
}

/** Scales and moves a model so it fits a 2-unit box, centred, standing on y = -1. */
export function normalise(T: Three, obj: THREE_NS.Object3D, size = 2): THREE_NS.Object3D {
  obj.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(obj);
  const dim = box.getSize(new T.Vector3());
  const k = size / Math.max(dim.x, dim.y, dim.z, 0.0001);
  const centre = box.getCenter(new T.Vector3());
  const holder = new T.Group();
  obj.position.sub(centre);
  holder.add(obj);
  holder.scale.setScalar(k);
  const wrap = new T.Group();
  wrap.add(holder);
  holder.position.y = (dim.y * k) / 2 - size / 2;
  return wrap;
}
