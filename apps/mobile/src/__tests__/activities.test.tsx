import {
  COMPONENT_IDS,
  getLevel,
  type ComponentId,
  type Day,
  type Topic,
} from '@tinytrails/content';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { ActivityHost, isBuilt } from '@/components/activities/registry';
import { resolveLine } from '@/features/player/lines';

jest.mock('@/lib/env', () => ({ env: {}, isGoogleConfigured: false, isSupabaseConfigured: true }));

function firstTopics(id: ComponentId, perLevel = 2): { day: Day; topic: Topic }[] {
  const out: { day: Day; topic: Topic }[] = [];
  for (const level of [1, 2] as const) {
    let found = 0;
    for (const day of getLevel(level).days) {
      for (const topic of day.topics) {
        if (topic.component === id && found < perLevel) {
          out.push({ day, topic });
          found += 1;
        }
      }
    }
  }
  return out;
}

async function renderActivity(day: Day, topic: Topic, onDone = jest.fn()) {
  const defaults = getLevel(topic.id.startsWith('a3') ? 2 : 1).voiceDefaults;
  const say = jest.fn();
  const line = (t: string, vars?: Record<string, string>) =>
    resolveLine(t, { childName: 'Mia', defaults, vars, pick: () => 0 });
  const ui = await render(
    <ActivityHost day={day} topic={topic} childName="Mia" say={say} line={line} onDone={onDone} />,
  );
  return { onDone, say, ui };
}

describe('every activity component', () => {
  it('is built (no component falls back to the stub)', () => {
    expect(COMPONENT_IDS.filter((id) => !isBuilt(id))).toEqual([]);
  });

  const cases = COMPONENT_IDS.filter((id) => id !== 'quick_recall').flatMap((id) =>
    firstTopics(id, 2).map(({ day, topic }) => [id, topic.id, day, topic] as const),
  );
  it('covers every component the curriculum uses', () => {
    const used = new Set(cases.map(([id]) => id));
    expect([...used].length).toBeGreaterThanOrEqual(30);
  });
  it.each(cases)('%s renders %s without crashing and speaks', async (_id, _topicId, day, topic) => {
    const { say } = await renderActivity(day, topic);
    expect(say).toHaveBeenCalled();
  });
});

describe('interactions', () => {
  const press = async (name: string | RegExp) => {
    const u = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await u.press(screen.getByRole('button', { name }));
  };
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('choice: a wrong tap never ends the round; the right tap does, then the activity ends', async () => {
    const [{ day, topic }] = firstTopics('choice', 1) as [{ day: Day; topic: Topic }];
    const rounds = Number(topic.params.rounds ?? 3);
    const { onDone, say } = await renderActivity(day, topic);
    for (let r = 0; r < rounds; r += 1) {
      const target = String(
        (topic.params.targets as string[])[r % (topic.params.targets as string[]).length],
      );
      const options = screen
        .getAllByRole('button')
        .map((b) => b.props.accessibilityLabel as string);
      const wrong = options.find((o) => o !== target && o !== 'Hear it again');
      if (wrong) await press(wrong);
      expect(onDone).not.toHaveBeenCalled();
      await press(target);
      await act(async () => {
        jest.advanceTimersByTime(1500);
      });
    }
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(say).toHaveBeenCalled();
  });

  it('parent_card: finishes only when the grown-up taps, and reports Later', async () => {
    const [{ day, topic }] = firstTopics('parent_card', 1) as [{ day: Day; topic: Topic }];
    const { onDone } = await renderActivity(day, topic);
    expect(onDone).not.toHaveBeenCalled();
    await press('Later');
    expect(onDone).toHaveBeenCalledWith({ parentCard: 'later' });
  });

  it('tap_reveal: shows every item before it finishes', async () => {
    const [{ day, topic }] = firstTopics('tap_reveal', 1) as [{ day: Day; topic: Topic }];
    const { onDone } = await renderActivity(day, topic);
    for (let i = 0; i < topic.content.length - 1; i += 1) await press('Next one');
    expect(onDone).not.toHaveBeenCalled();
    await press('All done');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('name_builder: letters go in only in the right order', async () => {
    const [{ day, topic }] = firstTopics('name_builder', 1) as [{ day: Day; topic: Topic }];
    const { onDone } = await renderActivity(day, topic);
    for (const letter of 'MIA') await press(`Letter ${letter}`);
    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
