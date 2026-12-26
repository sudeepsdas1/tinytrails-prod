import { hasIllustration, recolour, shade3d } from '@tinytrails/art';
import { getLevel1Day, level1Partners } from '@tinytrails/content';
import { animalCall } from '@/features/level1/animalCalls';
import { derivePlan, REPLAY_INTRO, type Plan } from '@/features/level1/derive';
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
});
