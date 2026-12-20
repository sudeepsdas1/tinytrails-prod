import { writeFileSync } from 'fs';
import { join } from 'path';
import { COMPONENT_IDS, getLevel, type Day, type Topic } from '@tinytrails/content';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ActivityHost } from '@/components/activities/registry';
import { clipKey, sentencesOf, withoutName } from '@/features/audio/lines';
import { resolveLine } from '@/features/player/lines';
import { NAME, spokenSentences } from '@/features/voice/spokenLines';

jest.mock('@/lib/env', () => ({ env: {}, isGoogleConfigured: false, isSupabaseConfigured: true }));

const { sentences, withName } = spokenSentences();
const listed = new Set(sentences.map(clipKey));

/** Some topics of every component from both levels, spread across the year. */
const sample = COMPONENT_IDS.flatMap((id) =>
  ([1, 2] as const).flatMap((level) => {
    const uses: { day: Day; topic: Topic; level: 1 | 2 }[] = [];
    for (const day of getLevel(level).days)
      for (const topic of day.topics) if (topic.component === id) uses.push({ day, topic, level });
    const step = Math.max(1, Math.floor(uses.length / 4));
    return uses.filter((_, i) => i % step === 0).slice(0, 4);
  }),
);

/** Presses whatever is on screen, over and over, letting timers run between presses. */
async function playThrough() {
  for (let i = 0; i < 30; i += 1) {
    const buttons = screen.queryAllByRole('button').filter((b) => {
      const label = String(b.props.accessibilityLabel ?? '');
      return label !== 'Skip' && label !== 'Later';
    });
    const radios = screen.queryAllByRole('radio');
    const all = [...buttons, ...radios];
    const target = all[(i * 7 + 1) % Math.max(all.length, 1)];
    if (target) await fireEvent.press(target);
    await act(async () => {
      jest.advanceTimersByTime(1700);
    });
  }
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('lists everything the activities say', async () => {
  const missing = new Set<string>();
  for (const { day, topic, level } of sample) {
    const defaults = getLevel(level).voiceDefaults;
    const said: string[] = [];
    const ui = await render(
      <ActivityHost
        day={day}
        topic={topic}
        childName={NAME}
        say={(t) => {
          said.push(t);
        }}
        line={(t, vars) => resolveLine(t, { childName: NAME, defaults, vars })}
        onDone={() => undefined}
      />,
    );
    await playThrough();
    await ui.unmount();
    for (const text of said)
      for (const s of sentencesOf(withoutName(text, NAME)))
        if (!s.includes(NAME) && !listed.has(clipKey(s))) missing.add(`${topic.component}: ${s}`);
  }
  expect([...missing]).toEqual([]);
}, 600000);

it('writes the list for the voice generator when asked', () => {
  expect(sentences.length).toBeGreaterThan(1000);
  if (process.env.EXPORT_VOICE_LINES !== '1') return;
  const out = join(__dirname, '..', '..', '..', '..', 'tools', 'voice', 'lines.txt');
  writeFileSync(out, sentences.join('\n') + '\n', 'utf8');
  console.info(`${sentences.length} sentences; ${withName} keep the name and stay unrecorded`);
});
