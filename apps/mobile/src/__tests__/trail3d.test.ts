import * as THREE from 'three';
import { getLevel1Day, level1Months, level1Outline } from '@tinytrails/content';
import { readFileSync } from 'fs';
import { join } from 'path';
import { HOW_TO_LINES, derivePlan } from '@/features/level1/derive';
import {
  PRAISE,
  playable,
  quotedIn,
  rightLine,
  wrongLine,
} from '@/features/level1/howto';
import { totalToffees, useLevel1Progress } from '@/features/level1/progress';
import { friendOf, makeProjector, MONTH_FRIENDS } from '@/features/trail3d/friends';
import { cameraFor, dayPoint, labelSide, pathX, seeded, SPACING } from '@/features/trail3d/path';
import { createWorld, groundY } from '@/features/trail3d/world';
import { createMascot } from '@/features/trail3d/mascot';
import { createPresent, toyModelFor } from '@/features/trail3d/presents';

describe('the 3D trail', () => {
  it('winds left and right instead of running straight', () => {
    const xs = Array.from({ length: 40 }, (_, i) => dayPoint(i).x);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(4);
    expect(dayPoint(3).z).toBe(-3 * SPACING);
    expect([-1, 1]).toContain(labelSide(7));
  });

  it('keeps the path flat and the hills beside it', () => {
    expect(groundY(pathX(-30), -30)).toBeCloseTo(0);
    expect(groundY(pathX(-30) + 25, -30)).toBeGreaterThan(0);
  });

  it('moves the camera back on narrow phones so the trail fits', () => {
    const tall = cameraFor(5, 0.45);
    const wide = cameraFor(5, 1.6);
    expect(tall.position.y).toBeGreaterThan(wide.position.y);
  });

  it('puts the next stops on screen, nearer ones lower and bigger', () => {
    const project = makeProjector(10, 400, 800);
    const near = project(dayPoint(10));
    const far = project(dayPoint(14));
    expect(near.visible).toBe(true);
    expect(near.y).toBeGreaterThan(far.y);
    expect(near.scale).toBeGreaterThan(far.scale);
  });

  it('loads the forest piece by piece as the view moves, one piece per frame', () => {
    const world = createWorld({
      total: 360,
      monthAt: (i) => level1Outline[i]?.month ?? 1,
      statusOf: (i) => (i < 3 ? 'done' : i === 3 ? 'next' : 'open'),
      nextIndex: () => 3,
      presentAt: (i) => (i === 29 ? toyModelFor('a brown teddy bear') : null),
    });
    const pieces = () => world.scene.children.filter((c) => c.type === 'Group').length;
    // The first picture: everything around the view at once.
    expect(world.focus(2, true)).toBe(false);
    const around = pieces();
    expect(around).toBeGreaterThanOrEqual(5);
    expect(around).toBeLessThanOrEqual(7);
    // Far along the trail: old pieces go at once, new ones come one per frame.
    expect(world.focus(26)).toBe(true);
    let frames = 1;
    while (world.focus(26)) frames += 1;
    expect(frames).toBeGreaterThan(2);
    expect(pieces()).toBeLessThanOrEqual(7);
    // Day 30's present is loaded with its piece of trail.
    const hasPresent = world.scene.children.some((c) => c.type === 'Group' && c.children.length > 0);
    expect(hasPresent).toBe(true);
    // The ground and path of every loaded piece are one mesh (one draw call), not two per piece.
    const flatMeshes = world.scene.children.filter((c) => c instanceof THREE.Mesh && !(c instanceof THREE.InstancedMesh));
    expect(flatMeshes.length).toBeLessThanOrEqual(2); // the land and the ring on the next stone
    // Light mode: no butterflies or grass tufts, and less forest kept ahead.
    world.setLite(true);
    while (world.focus(26)) frames += 1;
    expect(pieces()).toBeLessThanOrEqual(6);
    expect(world.skyColour()).toMatch(/^#[0-9a-f]{6}$/);
    world.tick(1000, 26);
    world.dispose();
    expect(pieces()).toBe(0);
  });

  it('turns every month toy from the curriculum into a 3D present', () => {
    for (const m of level1Months) expect(toyModelFor(m.toy).kind).not.toBe('box');
    expect(toyModelFor('a panda teddy')).toEqual({ kind: 'teddy', animal: 'panda' });
    expect(toyModelFor('a polar bear teddy')).toEqual({ kind: 'teddy', animal: 'polar' });
    expect(toyModelFor('a little red car')).toMatchObject({ kind: 'car' });
    expect(toyModelFor('a shiny gold racing car')).toMatchObject({ kind: 'racer' });
    const p = createPresent(toyModelFor('a green train'), 0, 0);
    p.update(500);
    p.dispose();
  });

  it('builds every buddy as a handful of meshes (few draw calls)', () => {
    for (const kind of ['lion', 'bunny', 'panda', 'fox', 'owl', 'elephant', 'koala', 'tiger', 'bear', 'polar'] as const) {
      const m = createMascot(kind);
      let meshes = 0;
      m.group.traverse((o) => {
        if ((o as import('three').Mesh).isMesh) meshes += 1;
      });
      expect(meshes).toBeLessThanOrEqual(6);
      m.update(1000, 0, 0, 0, 0.5, 0);
      m.dispose();
    }
  });

  it('gives every month its own animal friend', () => {
    expect(new Set(MONTH_FRIENDS).size).toBe(12);
    expect(friendOf(1)).not.toBe(friendOf(2));
  });

  it('places the same trees every time', () => {
    const a = seeded(42);
    const b = seeded(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('activities', () => {
  const day = getLevel1Day(3)!;

  it('leaves the parent cards out', () => {
    const list = playable(day);
    expect(list.length).toBeLessThan(day.activities.length);
    expect(list.every((a) => a.type !== 'parent' && a.component !== 'parent_card')).toBe(true);
  });

  it('gives every activity a question and a clear "how to play" line', () => {
    for (let n = 1; n <= 360; n += 37)
      for (const a of playable(getLevel1Day(n)!)) {
        const plan = derivePlan(a);
        expect(plan.question.length).toBeGreaterThan(0);
        expect(plan.howTo.length).toBeGreaterThan(0);
      }
  });

  it("uses the card's own lines for hints and cheers", () => {
    const findA = day.activities.find((a) => a.title === 'Find the letter A')!;
    expect(quotedIn(findA.wrongHint)).toEqual(["This one is A. Let's try again!"]);
    expect(wrongLine(findA, 0)).toBe("This one is A. Let's try again!");
    expect(wrongLine(findA, 1)).toBe('Look again.');
    expect(PRAISE).toContain(rightLine(findA, 0));
  });

  it('has every fixed line recorded in the af_heart list', () => {
    const lines = JSON.parse(
      readFileSync(join(__dirname, '../../../../tools/voice/h2/lines.json'), 'utf8'),
    ) as { text: string }[];
    const have = new Set(lines.map((l) => l.text));
    for (const l of [...HOW_TO_LINES, ...PRAISE, 'Look again.'])
      for (const s of l.match(/[^.!?]+[.!?]+/g) ?? [l]) expect(have).toContain(s.trim());
  });
});

describe('toffees', () => {
  it('counts a toffee once per activity, even when it is played again', () => {
    const { finish, markGolden } = useLevel1Progress.getState();
    finish('kid', 1, 1);
    finish('kid', 1, 1);
    finish('kid', 1, 2);
    markGolden('kid', 1);
    const days = useLevel1Progress.getState().byChild['kid']!;
    expect(days[1]!.toffees).toBe(2);
    expect(totalToffees(days)).toBe(3);
  });
});

