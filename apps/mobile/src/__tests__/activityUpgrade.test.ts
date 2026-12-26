import { hasIllustration, recolour, shade3d, toColouring } from '@tinytrails/art';
import { getLevel1Day, level1Partners } from '@tinytrails/content';
import { animalCall } from '@/features/level1/animalCalls';
import { derivePlan, REPLAY_INTRO, type Plan } from '@/features/level1/derive';
import { firstMove, LETTERS, letterLength } from '@/features/level1/letters';
import { tintFor } from '@/features/level1/Picture';

const activity = (day: number, id: string) => {
  const a = getLevel1Day(day)?.activities.find((x) => x.id === id);
  if (!a) throw new Error(`no ${id}`);
  return a;
};
const roundsOf = (p: Plan) => {
  if (p.mode !== 'rounds') throw new Error(`expected rounds, got ${p.mode}`);
  return p.rounds;
};

describe('picture styling', () => {
  it('swaps colours in one pass, so a swapped colour is not swapped again', () => {
    const xml = '<path fill="#FF6B6B"/><path fill="#5bc0eb"/>';
    expect(recolour(xml, { '#FF6B6B': '#5BC0EB', '#5BC0EB': '#FFC93C' })).toBe(
      '<path fill="#5BC0EB"/><path fill="#FFC93C"/>',
    );
  });

  it('gives filled shapes a soft round light, but leaves ink and marked-flat drawings alone', () => {
    const xml = '<svg><g><path fill="#FF6B6B" stroke="#2B2D42"/><path fill="#2B2D42"/></g></svg>';
    const out = shade3d(xml);
    expect(out).toContain('radialGradient');
    expect(out).toContain('fill="url(#s3dFF6B6B)"');
    expect(out).toContain('<path fill="#2B2D42"/>');
    expect(shade3d('<svg data-flat=""><path fill="#FF6B6B"/></svg>')).not.toContain('radialGradient');
  });

  it('paints a "blue ball" blue instead of putting a ball on a blue disc', () => {
    const t = tintFor('blue ball');
    expect(t?.slug).toBe('ball_plain');
    expect(Object.values(t?.colours ?? {})).toContain('#5BC0EB');
    expect(tintFor('red apple')).toBeNull();
    expect(tintFor('ball')).toBeNull();
  });
});

describe('activity upgrade', () => {
  it('replays ask the same question as the first time, after a short intro', () => {
    const plan = derivePlan(activity(8, 'l1-d008-a1'));
    expect(plan.intro).toBe(REPLAY_INTRO);
    expect(plan.question).not.toMatch(/remember/i);
  });

  it('shows the whole set before one toy goes missing', () => {
    for (const r of roundsOf(derivePlan(activity(14, 'l1-d014-a7')))) {
      expect(r.before?.length).toBeGreaterThan(r.show?.length ?? 0);
    }
  });

  it('plays the drum, bells and xylophone the card names (no piano)', () => {
    const words = roundsOf(derivePlan(activity(6, 'l1-d006-a5'))).flatMap((r) => r.options.map((o) => o.word));
    expect(words).toContain('xylophone');
    expect(words).not.toContain('piano');
    expect(hasIllustration('xylophone')).toBe(true);
  });

  it('lets the child choose "Thank you" from two cards', () => {
    const [r] = roundsOf(derivePlan(activity(22, 'l1-d022-a7')));
    expect(r?.options).toHaveLength(2);
    expect(r?.right).toEqual(['thank_you-0']);
  });

  it('matches each picture with its partner, not with a copy of itself', () => {
    const plan = derivePlan(activity(7, 'l1-d007-a5'));
    if (plan.mode !== 'sort') throw new Error('expected sort');
    expect(plan.items.map((i) => i.after)).toEqual(expect.arrayContaining(['Eyes and see!']));
    for (const it of plan.items) {
      const bin = plan.bins.find((b) => b.id === it.bin);
      expect(bin?.word).not.toBe(it.option.word);
    }
  });

  it('has a picture or colour for every partner, and keeps the curriculum partner first', () => {
    for (const items of [['eyes', 'ears', 'nose'], ['car', 'train', 'boat'], ['gift', 'bump', 'asking']]) {
      const set = level1Partners(items);
      expect(set?.[0]?.source).toBe('curriculum');
      for (const m of set ?? []) expect(m.colour ?? hasIllustration(m.picture ?? '')).toBeTruthy();
    }
  });

  it('knows what the animals say', () => {
    expect(animalCall('cow')).toBe('Moo!');
    expect(animalCall('black crow')).toBe('Caw caw!');
    expect(animalCall('apple')).toBeUndefined();
  });

  it('has a tracing path for every letter, inside the box, with a start and a hand move', () => {
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
    expect(Object.keys(LETTERS).sort()).toEqual([...abc].sort());
    for (const g of abc) {
      const strokes = LETTERS[g]!;
      for (const s of strokes) for (const [x, y] of s) expect(x >= 0 && x <= 100 && y >= 0 && y <= 100).toBe(true);
      expect(letterLength(strokes)).toBeGreaterThan(30);
      const { move } = firstMove(strokes);
      expect(Math.hypot(move[0], move[1])).toBeGreaterThan(5);
    }
  });

  it('tells the child where to start tracing', () => {
    const tracing = (n: number) => {
      const day = getLevel1Day(n)!;
      return day.activities.map((a) => derivePlan(a)).find((p) => p.mode === 'draw' && p.glyph);
    };
    expect(tracing(2)?.question).toBe("Let's draw A! Start at the top.");
    expect(tracing(212)?.question).toBe("Let's draw e! Start at the green dot.");
  });

  it('makes a colouring page: outline and eyes stay, overlays go, body lines take the paint, other lines keep their colour', () => {
    const xml =
      '<path fill="#FF6B6B" stroke="#2B2D42"/><path fill="#FF6B6B" stroke="#2B2D42"/><path fill="#D94F4F" stroke="none"/>' +
      '<circle fill="#2B2D42"/><path stroke="#7F5233"/><path stroke="#FF6B6B"/><path stroke="#FFFFFF"/>';
    expect(toColouring(xml)).toBe(
      '<path fill="#FFFFFF" stroke="#2B2D42"/><path fill="#FFFFFF" stroke="#2B2D42"/>' +
        '<circle fill="#2B2D42"/><path stroke="#7F5233"/><path stroke="#FFFFFF"/><path stroke="#FFFFFF"/>',
    );
    expect(toColouring(xml, '#5BC0EB')).toBe(
      '<path fill="#5BC0EB" stroke="#2B2D42"/><path fill="#5BC0EB" stroke="#2B2D42"/>' +
        '<circle fill="#2B2D42"/><path stroke="#7F5233"/><path stroke="#5BC0EB"/><path stroke="#FFFFFF"/>',
    );
  });
});

describe('clear words for every line', () => {
  const lines = (n: number) =>
    getLevel1Day(n)!.activities.flatMap((a) => {
      const p = derivePlan(a);
      return [p.question, ...(p.mode === 'rounds' ? p.rounds.flatMap((r) => [r.say, r.after ?? '']) : [])];
    });

  it('names X like every other letter, never reading the grown-up note "(as in box)" aloud', () => {
    const all = [85, 86, 184, 281].flatMap(lines);
    expect(all.some((l) => /as in box|\bks\b/.test(l))).toBe(false);
    expect(all).toContain('This is X! Repeat after me: X!');
    expect(all).toContain('X for box! Box ends with X.');
  });

  it('names family members without "a" ("This is Mummy!")', () => {
    const all = lines(15);
    expect(all).toContain('This is Mummy! Tap to hear more.');
    expect(all.some((l) => /\ba (mummy|papa|dadi)\b/i.test(l))).toBe(false);
  });

  it('calls a feeling a face and an action a picture in "find the same"', () => {
    expect(lines(290)).toContain('Find the same one! Where is the other sad face?');
    expect(lines(320)).toContain('Find the same one! Where is the other sleeping picture?');
  });

  it('keeps the space in two-part sounds ("Beep beep!", never "Beepbeep!")', () => {
    const all = lines(123);
    expect(all.some((l) => l.includes('Beep beep! Who says beep beep?'))).toBe(true);
    expect(all.some((l) => /beepbeep/i.test(l))).toBe(false);
  });
});
