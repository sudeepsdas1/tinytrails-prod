import type * as THREE_NS from 'three';
import { giftBox, type BoxLook } from './box';
import { Kit, normalise, type Quality, type Three } from './kit';
import * as A from './toys';
import * as B from './toys2';
import { trophy, type TrophyEmblem } from './trophies';

export * from './gifts';
export type { BoxLook, Quality, Three, TrophyEmblem };

const BUILDERS: Record<string, (k: Kit) => THREE_NS.Group> = {
  ball: A.ball,
  duck: A.duck,
  teddy_brown: A.brownTeddy,
  blocks: A.blocks,
  xylophone: A.xylophone,
  red_car: A.redCar,
  rings: A.rings,
  shape_sorter: A.shapeSorter,
  panda: A.pandaTeddy,
  watering_can: A.wateringCan,
  tricycle: A.tricycle,
  blue_bus: A.blueBus,
  spinning_top: A.spinningTop,
  toy_phone: B.toyPhone,
  bunny: A.bunnyTeddy,
  drum: B.drum,
  kite: B.kite,
  fire_engine: A.fireEngine,
  boat: A.boat,
  bubble_wand: B.bubbleWand,
  elephant: A.elephantTeddy,
  puzzle_box: B.puzzleBox,
  rocket: A.rocket,
  green_train: A.greenTrain,
  aeroplane: A.aeroplane,
  tea_set: B.teaSet,
  lion: A.lionTeddy,
  rattle: B.rattle,
  bucket_spade: B.bucketSpade,
  auto_rickshaw: A.autoRickshaw,
  toy_piano: B.toyPiano,
  dinosaur: B.dinosaur,
  polar_bear: A.polarTeddy,
  star_wand: B.starWand,
  guitar: B.guitar,
  gold_car: A.goldCar,
};

export const hasGiftModel = (id: string): boolean => id in BUILDERS;

/**
 * Builds a gift as a three.js group that fits a 2-unit box, centred, standing on y = -1, facing +z.
 * Vehicles are turned three-quarters so they read as vehicles from the front.
 */
export function buildGift(T: Three, id: string, quality: Quality): THREE_NS.Object3D {
  const make = BUILDERS[id];
  if (!make) throw new Error(`No model for gift ${id}`);
  const model = make(new Kit(T, quality));
  return normalise(T, model);
}

export function buildGiftBox(T: Three, look: BoxLook, quality: Quality): THREE_NS.Object3D {
  return giftBox(new Kit(T, quality), look);
}

export function buildTrophy(T: Three, emblem: TrophyEmblem, quality: Quality): THREE_NS.Object3D {
  return normalise(T, trophy(new Kit(T, quality), emblem));
}

/** Frees the geometry and materials of a model built here. */
export function disposeModel(obj: THREE_NS.Object3D): void {
  const mats = new Set<THREE_NS.Material>();
  obj.traverse((o) => {
    const m = o as THREE_NS.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
    }
  });
  mats.forEach((m) => m.dispose());
}
