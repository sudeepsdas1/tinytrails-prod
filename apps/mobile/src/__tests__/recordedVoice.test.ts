import { readdirSync } from 'fs';
import { join, relative } from 'path';
import { sentencesOf, clipKey, withoutName } from '@/features/audio/lines';
import {
  clipUrls,
  lineSeconds,
  prefetchMonth,
  parseManifest,
  playRecordedLine,
  prepareVoice,
  stopRecordedLine,
} from '@/features/audio/voice';

jest.mock('@/lib/env', () => ({ env: { voiceBaseUrl: 'https://example.test/voice/' } }));

type Listener = (s: { isLoaded: boolean; didJustFinish: boolean }) => void;
let mockAutoLoad = false;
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
        if (mockAutoLoad) setTimeout(() => l({ isLoaded: true, didJustFinish: false }), 0);
        return { remove: jest.fn() };
      },
    };
    mockPlayers.push(player);
    return player;
  },
}));

const A = '0123456789abcdef.m4a';
const B = 'fedcba9876543210.m4a';
const manifest = {
  format: 2,
  clips: { well_done: { f: A, d: 0.9 }, look_again: { f: B, d: 1.1 } },
  months: { '0': ['well_done'], '1': ['look_again'] },
};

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
  it('plays the recorded sentences and skips the rest (never the phone voice)', () => {
    expect(clipUrls('Well done, Mia! Look again.', 'Mia')).toEqual([
      `https://example.test/voice/h2/clips/${A}`,
      `https://example.test/voice/h2/clips/${B}`,
    ]);
    expect(clipUrls('Well done! Something new.')).toEqual([
      `https://example.test/voice/h2/clips/${A}`,
    ]);
    expect(clipUrls('Something new.')).toBeNull();
    expect(clipUrls('This is Mia.', 'Mia')).toBeNull();
  });

  it('ignores manifest entries that point elsewhere', () => {
    const parsed = parseManifest({ format: 2, clips: { a: { f: '../x.m4a' }, b: { f: A, d: 2 } } });
    expect(parsed?.clips).toEqual({ b: A });
    expect(parseManifest({ format: 1, clips: {} })).toBeNull();
  });

  it('adds up how long a recorded line lasts', () => {
    expect(lineSeconds('Well done! Look again.')).toBeCloseTo(2);
    expect(lineSeconds('Well done! Something new.')).toBeNull();
  });

  it('fetches a month and the app-wide clips, once', async () => {
    mockAutoLoad = true;
    const failed = await prefetchMonth(1);
    mockAutoLoad = false;
    expect(failed).toBe(0);
    expect(mockPlayers.map((p) => p.url.split('/').pop()).sort()).toEqual([A, B].sort());
  });

  it('plays the sentences one after the other', () => {
    jest.useFakeTimers();
    const onFail = jest.fn();
    expect(playRecordedLine('Well done! Look again.', { onFail })).toBe(true);
    mockPlayers[0]!.listener!({ isLoaded: true, didJustFinish: false });
    expect(mockPlayers[0]!.play).toHaveBeenCalledTimes(1);
    mockPlayers[0]!.listener!({ isLoaded: true, didJustFinish: true });
    jest.advanceTimersByTime(1);
    expect(mockPlayers[1]!.url).toContain(B);
    expect(onFail).not.toHaveBeenCalled();
  });

  it('gives up quietly when a clip cannot be fetched', () => {
    jest.useFakeTimers();
    const onFail = jest.fn();
    playRecordedLine('Well done!', { onFail });
    jest.advanceTimersByTime(6500);
    expect(onFail).toHaveBeenCalledTimes(1);
  });
});

// Voice clips stream from storage. Bundled: the sound effects and the rhymes' sing-along music
// (the tune only, made in code, no voice).
it('bundles no recorded voice in the app, only the sound effects and the sing-along music', () => {
  const assets = join(__dirname, '..', '..', 'assets');
  const audio = readdirSync(assets, { recursive: true })
    .map((f) => relative(assets, join(assets, String(f))).replace(/\\/g, '/'))
    .filter((f) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(f));
  expect(audio.filter((f) => !/^sounds\/[^/]+\.wav$/.test(f) && !/^rhymes\/rhyme-[a-z0-9-]+\.m4a$/.test(f))).toEqual([]);
});
