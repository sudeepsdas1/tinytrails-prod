import { hush, speak } from '@/features/voice/speak';

type End = () => void;
const played: string[] = [];
const enders: End[] = [];

jest.mock('@/features/audio/mute', () => ({ isMuted: () => false }));
jest.mock('@/features/audio/voice', () => ({
  stopRecordedLine: jest.fn(),
  playRecordedLine: (text: string, o: { onEnd?: End }) => {
    played.push(text);
    if (o.onEnd) enders.push(o.onEnd);
    return true;
  },
}));

const say = (t: string) => speak(t, 'en-US', 'gentle');
const finish = () => enders.shift()?.();

beforeEach(() => {
  hush();
  played.length = 0;
  enders.length = 0;
});

describe('voice queue', () => {
  it('plays a line once however often it is asked for while it plays', () => {
    for (let i = 0; i < 5; i++) say('Tap the cat!');
    expect(played).toEqual(['Tap the cat!']);
  });

  it('lets the current line finish, then plays the next ones in order, without repeats', () => {
    say('Find the letter B!');
    say('D');
    say('Look again.');
    say('D');
    expect(played).toEqual(['Find the letter B!']);
    finish();
    expect(played).toEqual(['Find the letter B!', 'D']);
    finish();
    expect(played).toEqual(['Find the letter B!', 'D', 'Look again.']);
  });

  it('keeps only the two newest waiting lines', () => {
    say('one');
    say('two');
    say('three');
    say('four');
    finish();
    finish();
    finish();
    expect(played).toEqual(['one', 'three', 'four']);
  });

  it('starts at once when asked to interrupt', () => {
    say('one');
    say('two');
    speak('again', 'en-US', 'gentle', undefined, { interrupt: true });
    expect(played).toEqual(['one', 'again']);
    finish(); // the old line's end is ignored
    finish();
    expect(played).toEqual(['one', 'again']);
  });
});
