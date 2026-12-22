import { NicknameTaken, fetchBoard, joinBoard } from '@/features/leaderboard/api';

const mockEnv = { apiBaseUrl: 'https://api.example.test' };
jest.mock('@/lib/env', () => ({
  get env() {
    return mockEnv;
  },
}));

const mockApiFetch = jest.fn();
jest.mock('@/lib/api', () => ({ apiFetch: (...a: unknown[]) => mockApiFetch(...a) }));

const mockView = jest.fn();
const mockUpsert = jest.fn();
jest.mock('@/lib/supabase', () => ({
  getSupabase: () => ({
    from: (table: string) =>
      table === 'explorers_view'
        ? { select: () => ({ limit: () => mockView() }) }
        : { upsert: (...a: unknown[]) => mockUpsert(...a) },
  }),
}));

const json = (status: number, body: unknown) => ({
  status,
  ok: status < 300,
  json: async () => body,
});
const real = { nickname: 'Star Kid', buddy: 'owl', days_done: 50, streak: 2 };

beforeEach(() => {
  mockEnv.apiBaseUrl = 'https://api.example.test';
  mockApiFetch.mockReset();
  mockView.mockReset();
  mockUpsert.mockReset();
});

describe('leaderboard and the backend', () => {
  it('reads the board from the API when this build has one, with the app’s samples', async () => {
    mockApiFetch.mockResolvedValue(
      json(200, [
        { ...real, sample: false },
        { nickname: 'Server Sample', buddy: 'fox', days_done: 1, streak: 0, sample: true },
      ]),
    );
    const board = await fetchBoard();
    expect(mockApiFetch).toHaveBeenCalledWith('/v1/explorers', undefined);
    expect(mockView).not.toHaveBeenCalled();
    expect(board[0]).toEqual({ ...real, sample: false });
    expect(board.some((e) => e.nickname === 'Server Sample')).toBe(false);
    expect(board.filter((e) => e.sample)).toHaveLength(4);
  });

  it('falls back to Supabase when the server cannot be reached', async () => {
    mockApiFetch.mockRejectedValue(new Error('Network request failed'));
    mockView.mockResolvedValue({ data: [real], error: null });
    const board = await fetchBoard();
    expect(board[0]).toEqual({ ...real, sample: false });
  });

  it('goes straight to Supabase when no API is set up', async () => {
    mockEnv.apiBaseUrl = '';
    mockView.mockResolvedValue({ data: [], error: null });
    expect(await fetchBoard()).toHaveLength(5);
    expect(mockApiFetch).not.toHaveBeenCalled();
  });

  it('says so when another family has the nickname, on either path', async () => {
    mockApiFetch.mockResolvedValue(json(409, { detail: 'taken' }));
    await expect(joinBoard('p1', 'Star Kid')).rejects.toBeInstanceOf(NicknameTaken);
    mockEnv.apiBaseUrl = '';
    mockUpsert.mockResolvedValue({ error: { code: '23505' } });
    await expect(joinBoard('p1', 'Star Kid')).rejects.toBeInstanceOf(NicknameTaken);
  });
});
