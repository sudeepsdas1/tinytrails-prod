import { getDay } from '@tinytrails/content';
import { render, screen } from '@testing-library/react-native';
import { IntroStep } from '@/features/player/IntroStep';
import { TaskIntroStep } from '@/features/player/TaskIntroStep';

const day = getDay(1, 1)!;

describe('explaining the day', () => {
  it('lists every task in the day plan', async () => {
    await render(
      <IntroStep
        buddy="lion"
        title={day.title}
        day={day}
        text="Hi!"
        say={jest.fn()}
        onNext={jest.fn()}
      />,
    );
    day.topics.forEach((t, i) => {
      expect(screen.getByText(new RegExp(`^${i + 1}\\. ${t.activity}`))).toBeTruthy();
    });
  });

  it('introduces a task with what to do and speaks it', async () => {
    const say = jest.fn();
    const topic = day.topics[0]!;
    await render(
      <TaskIntroStep
        topic={topic}
        number={1}
        total={day.topics.length}
        voice={topic.voice.intro}
        say={say}
        onNext={jest.fn()}
      />,
    );
    expect(screen.getByText('What to do')).toBeTruthy();
    expect(screen.getByText(topic.examples.join(', '))).toBeTruthy();
    expect(say).toHaveBeenCalledWith(topic.voice.intro);
  });
});
