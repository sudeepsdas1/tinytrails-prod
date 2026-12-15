import * as SecureStore from 'expo-secure-store';

/**
 * Supabase sessions are larger than SecureStore's ~2 KB value limit, so the session is split into
 * chunks. Tokens stay in the OS keystore (Android Keystore / iOS Keychain), not in plain storage.
 */
const CHUNK_SIZE = 1800;
const countKey = (key: string) => `${key}.n`;
const chunkKey = (key: string, i: number) => `${key}.${i}`;

async function removeChunks(key: string, from: number, to: number) {
  for (let i = from; i < to; i++) await SecureStore.deleteItemAsync(chunkKey(key, i));
}

export const chunkedSecureStorage = {
  async getItem(key: string): Promise<string | null> {
    const countRaw = await SecureStore.getItemAsync(countKey(key));
    const count = countRaw ? Number.parseInt(countRaw, 10) : 0;
    if (!count) return null;
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(chunkKey(key, i));
      if (part === null) return null; // incomplete write: treat as signed out
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    const previousRaw = await SecureStore.getItemAsync(countKey(key));
    const previous = previousRaw ? Number.parseInt(previousRaw, 10) : 0;
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) chunks.push(value.slice(i, i + CHUNK_SIZE));
    for (let i = 0; i < chunks.length; i++)
      await SecureStore.setItemAsync(chunkKey(key, i), chunks[i] ?? '');
    await SecureStore.setItemAsync(countKey(key), String(chunks.length));
    await removeChunks(key, chunks.length, previous);
  },

  async removeItem(key: string): Promise<void> {
    const countRaw = await SecureStore.getItemAsync(countKey(key));
    const count = countRaw ? Number.parseInt(countRaw, 10) : 0;
    await removeChunks(key, 0, count);
    await SecureStore.deleteItemAsync(countKey(key));
  },
};
