import * as THREE from 'three';

/**
 * Helpers for the little 3D figures (the buddy, the month presents). A figure is made of many
 * simple shapes; drawing each shape on its own costs one draw call each, which makes the trail
 * lag on slower phones. A `Piece` collects shapes with their colours and merges them into one
 * mesh with vertex colours: one draw call for the whole piece.
 */

export type Vec3 = [number, number, number];

/** Shared unit shapes. Created once and reused by every figure. */
let shapes: {
  ball: THREE.BufferGeometry;
  cone: THREE.BufferGeometry;
  tube: THREE.BufferGeometry;
  box: THREE.BufferGeometry;
  disc: THREE.BufferGeometry;
  wheel: THREE.BufferGeometry;
} | null = null;

/**
 * Smoother shapes for pre-rendered pictures (the render tool calls this once before building
 * figures). The app never calls it: on phones the light shapes keep the trail fast.
 */
export function setRenderDetail(): void {
  shapes = {
    ball: new THREE.IcosahedronGeometry(1, 6),
    cone: new THREE.ConeGeometry(1, 1, 40),
    tube: new THREE.CylinderGeometry(1, 1, 1, 40),
    box: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CircleGeometry(1, 48),
    wheel: new THREE.CylinderGeometry(1, 1, 1, 48).rotateZ(Math.PI / 2),
  };
}

export function unitShapes() {
  shapes ??= {
    ball: new THREE.IcosahedronGeometry(1, 2),
    cone: new THREE.ConeGeometry(1, 1, 10),
    tube: new THREE.CylinderGeometry(1, 1, 1, 10),
    box: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CircleGeometry(1, 20),
    // A wheel: a short cylinder lying on its side, axle along x.
    wheel: new THREE.CylinderGeometry(1, 1, 1, 14).rotateZ(Math.PI / 2),
  };
  return shapes;
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const p = new THREE.Vector3();
const s = new THREE.Vector3();

export class Piece {
  private positions: number[] = [];
  private normals: number[] = [];
  private colours: number[] = [];
  private colour = new THREE.Color();
  private normalMatrix = new THREE.Matrix3();

  /** Adds a shape: placed at `pos`, stretched by `scale`, turned by `rot` (radians, XYZ). */
  add(geo: THREE.BufferGeometry, hex: string, pos: Vec3, scale: Vec3, rot: Vec3 = [0, 0, 0]) {
    e.set(rot[0], rot[1], rot[2]);
    q.setFromEuler(e);
    p.set(...pos);
    s.set(...scale);
    m4.compose(p, q, s);
    this.normalMatrix.getNormalMatrix(m4);
    this.colour.set(hex);
    const flat = geo.index ? geo.toNonIndexed() : geo;
    const pa = flat.getAttribute('position');
    const na = flat.getAttribute('normal');
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let k = 0; k < pa.count; k += 1) {
      v.fromBufferAttribute(pa, k).applyMatrix4(m4);
      this.positions.push(v.x, v.y, v.z);
      if (na) n.fromBufferAttribute(na, k).applyMatrix3(this.normalMatrix).normalize();
      else n.set(0, 1, 0);
      this.normals.push(n.x, n.y, n.z);
      this.colours.push(this.colour.r, this.colour.g, this.colour.b);
    }
    if (flat !== geo) flat.dispose();
    return this;
  }

  /** The same shape on the left and the right (x mirrored, y and z turns flipped). */
  pair(geo: THREE.BufferGeometry, hex: string, pos: Vec3, scale: Vec3, rot: Vec3 = [0, 0, 0]) {
    this.add(geo, hex, pos, scale, rot);
    return this.add(geo, hex, [-pos[0], pos[1], pos[2]], scale, [rot[0], -rot[1], -rot[2]]);
  }

  get empty() {
    return this.positions.length === 0;
  }

  /** One mesh for everything added so far. The geometry belongs to the caller (dispose it). */
  build(material: THREE.Material): THREE.Mesh {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colours, 3));
    geo.computeBoundingSphere();
    return new THREE.Mesh(geo, material);
  }
}

/** The material every figure uses: soft shading, colours from the vertices. */
export const figureMaterial = () => new THREE.MeshLambertMaterial({ vertexColors: true });
