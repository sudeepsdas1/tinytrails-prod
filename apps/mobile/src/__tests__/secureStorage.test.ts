import * as SecureStore from 'expo-secure-store';
import { chunkedSecureStorage } from '@/lib/secureStorage';

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => {
      if (v.length > 2048) throw new Error('value too large for SecureStore');
      store.set(k, v);
    }),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
  };
});

const store = (SecureStore as unknown as { __store: Map<string, string> }).__store;

beforeEach(() => store.clear());

describe('chunkedSecureStorage', () => {
  it('stores a large session in chunks under the 2 KB limit and reads it back', async () => {
    const big = JSON.stringify({ access_token: 'x'.repeat(5000), refresh_token: 'y'.repeat(200) });
    await chunkedSecureStorage.setItem('sb-test-auth-token', big);
    expect(await chunkedSecureStorage.getItem('sb-test-auth-token')).toBe(big);
    expect([...store.values()].every((v) => v.length <= 1800 || /^\d+$/.test(v))).toBe(true);
  });
  it('returns null when nothing is stored or a chunk is missing', async () => {
    expect(await chunkedSecureStorage.getItem('nothing')).toBeNull();
    await chunkedSecureStorage.setItem('k', 'z'.repeat(4000));
    store.delete('k.1');
    expect(await chunkedSecureStorage.getItem('k')).toBeNull();
  });
  it('removes stale chunks when the value shrinks, and everything on removeItem', async () => {
    await chunkedSecureStorage.setItem('k', 'a'.repeat(5000));
    await chunkedSecureStorage.setItem('k', 'short');
    expect([...store.keys()].sort()).toEqual(['k.0', 'k.n']);
    await chunkedSecureStorage.removeItem('k');
    expect(store.size).toBe(0);
  });
});
