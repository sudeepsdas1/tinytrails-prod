import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { GIFTS, buildGift, buildGiftBox, buildTrophy, giftForDay, giftLine, hasGiftModel, isGoldenGiftDay } from '../src/index';

test('36 gifts, one every 10 days, golden boxes every 30', () => {
  assert.equal(GIFTS.length, 36);
  assert.deepEqual(GIFTS.map((g) => g.day), Array.from({ length: 36 }, (_, i) => (i + 1) * 10));
  assert.equal(giftForDay(10)?.id, 'ball');
  assert.equal(giftForDay(360)?.id, 'gold_car');
  assert.equal(giftForDay(15), undefined);
  assert.equal(isGoldenGiftDay(30), true);
  assert.equal(isGoldenGiftDay(40), false);
  assert.equal(giftLine(GIFTS[0]!), 'Wow! A bouncy ball for you!');
  assert.equal(giftLine(GIFTS[20]!), 'Wow! An elephant teddy for you!');
});

test('every gift has a model that builds and fits the 2-unit box', () => {
  for (const g of GIFTS) {
    assert.ok(hasGiftModel(g.id), g.id);
    for (const q of ['realtime', 'render'] as const) {
      const m = buildGift(THREE, g.id, q);
      const box = new THREE.Box3().setFromObject(m);
      const size = box.getSize(new THREE.Vector3());
      assert.ok(Math.max(size.x, size.y, size.z) <= 2.001, `${g.id} too big`);
      assert.ok(Math.abs(box.min.y + 1) < 0.01, `${g.id} not standing on the floor`);
    }
  }
});

test('the realtime models stay light enough for a phone', () => {
  let worst = 0;
  for (const g of GIFTS) {
    let tris = 0;
    buildGift(THREE, g.id, 'realtime').traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) tris += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position!.count) / 3;
    });
    worst = Math.max(worst, tris);
  }
  assert.ok(worst < 40000, `heaviest gift has ${worst} triangles`);
});

test('the gift box builds in every state', () => {
  for (const golden of [false, true]) for (const ribbon of [0, 1, 2, 3]) assert.ok(buildGiftBox(THREE, { golden, ribbon, open: 0 }, 'realtime'));
  assert.ok(buildGiftBox(THREE, { golden: true, ribbon: 3, open: 1 }, 'render'));
});

test('every trophy builds', () => {
  for (const e of ['star', 'flame', 'blocks', 'abacus', 'book', 'note'] as const) assert.ok(buildTrophy(THREE, e, 'realtime'));
});
