import { readdirSync } from 'fs';
import { join, relative } from 'path';
import { sentencesOf, clipKey, withoutName } from '@/features/audio/lines';
import {
  clipUrls,
  parseManifest,
  playRecordedLine,
  prepareVoice,
  stopRecordedLine,
} from '@/features/audio/voice';

jest.mock('@/lib/env', () => ({ env: { voiceBaseUrl: 'https://example.test/voice/' } }));

type Listener = (s: { isLoaded: boolean; didJustFinish: boolean }) => void;
const mockPlayers: { url: string; listener?: Listener; play: jest.Mock; remove: jest.Mock }[] = [];
jest.mock('expo-audio', () => ({
  createAudioPlayer: (url: string) => {
    const player = {
      url,
      listener: undefined as Listener | undefined,
      play: jest.fn(),
      remove: jest.fn(),
      setPlaybackRate: jest.fn(),
      addListener: (_: string, l: Listener) => {
        player.listener = l;
      },
    };
    mockPlayers.push(player);
    return player;
  },
}));

const A = '0123456789abcdef.mp3';
const B = 'fedcba9876543210.mp3';
const manifest = { format: 1, clips: { well_done: A, look_again: B } };

beforeAll(async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => manifest });
  await prepareVoice();
});
afterEach(() => {
  stopRecordedLine();
  mockPlayers.length = 0;
  jest.useRealTimers();
});

describe('splitting lines', () => {
  it('records sentence by sentence', () => {
    expect(sentencesOf("Oops! Let's try again.")).toEqual(['Oops!', "Let's try again."]);
    expect(sentencesOf('two fingers!')).toEqual(['two fingers!']);
    expect(clipKey("Let's try again.")).toBe('let_s_try_again');
  });

  it("leaves out the child's name only where the sentence still reads well", () => {
    expect(withoutName('Well done, Mia!', 'Mia')).toBe('Well done!');
    expect(withoutName('Hi Mia! Ready?', 'Mia')).toBe('Hi! Ready?');
    expect(withoutName('Mia, can you wave?', 'Mia')).toBe('Can you wave?');
    expect(withoutName('This is Mia.', 'Mia')).toBe('This is Mia.');
  });
});

describe('hosted recordings', () => {
  it('uses them only when the whole line is recorded', () => {
    expect(clipUrls('Well done, Mia! Look again.', 'Mia')).toEqual([
      `https://example.test/voice/clips/${A}`,
      `https://example.test/voice/clips/${B}`,
    ]);
    expect(clipUrls('Well done! Something new.')).toBeNull();
    expect(clipUrls('This is Mia.', 'Mia')).toBeNull();
  });

  it('ignores manifest entries that point elsewhere', () => {
    expect(parseManifest({ format: 1, clips: { a: '../x.mp3', b: A } })).toEqual({ b: A });
    expect(parseManifest({ clips: {} })).toBeNull();
  });

  it('plays the sentences one after the other', () => {
    const onFail = jest.fn();
    expect(playRecordedLine('Well done! Look again.', { onFail })).toBe(true);
    mockPlayers[0]!.listener!({ isLoaded: true, didJustFinish: false });
    expect(mockPlayers[0]!.play).toHaveBeenCalledTimes(1);
    mockPlayers[0]!.listener!({ isLoaded: true, didJustFinish: true });
    expect(mockPlayers[1]!.url).toContain(B);
    expect(onFail).not.toHaveBeenCalled();
  });

  it('falls back to the phone voice when a clip cannot be fetched', () => {
    jest.useFakeTimers();
    const onFail = jest.fn();
    playRecordedLine('Well done!', { onFail });
    jest.advanceTimersByTime(3000);
    expect(onFail).toHaveBeenCalledTimes(1);
  });
});

it('bundles no recorded audio in the app, only the sound effects', () => {
  const assets = join(__dirname, '..', '..', 'assets');
  const audio = readdirSync(assets, { recursive: true })
    .map((f) => relative(assets, join(assets, String(f))).replace(/\\/g, '/'))
    .filter((f) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(f));
  expect(audio.filter((f) => !/^sounds\/[^/]+\.wav$/.test(f))).toEqual([]);
});
