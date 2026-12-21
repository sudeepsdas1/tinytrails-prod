import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Crash-loop guard for the 3D trail. Before the 3D view starts, a "starting" count is saved; after
 * it has drawn for a few seconds the count goes back to 0. If the app dies while starting 3D (a
 * native crash the error boundary cannot catch), the count stays up, and the next launch uses the
 * flat trail from then on, so the app can always open. Testing tools can reset it.
 */
const KEY = 'tinytrails-trail3d-v1';
const MAX_FAILED_STARTS = 1;

interface Saved {
  starts: number;
  off: boolean;
}

async function read(): Promise<Saved> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as Partial<Saved>) : {};
    return { starts: typeof v.starts === 'number' ? v.starts : 0, off: v.off === true };
  } catch {
    return { starts: 0, off: false };
  }
}

const write = (v: Saved) => AsyncStorage.setItem(KEY, JSON.stringify(v)).catch(() => undefined);

/** Whether this phone should try the 3D trail. */
export async function canTry3d(): Promise<boolean> {
  const v = await read();
  return !v.off && v.starts < MAX_FAILED_STARTS;
}

/** Call just before the 3D view is created. */
export async function markStarting(): Promise<void> {
  const v = await read();
  await write({ ...v, starts: v.starts + 1 });
}

/** Call once the 3D view has drawn for a while: it works on this phone. */
export const markWorking = (): Promise<void> => write({ starts: 0, off: false });

/** Call when the 3D view failed in a way we caught: use the flat trail from now on. */
export const markBroken = (): Promise<void> => write({ starts: MAX_FAILED_STARTS, off: true });

/** Testing tools: let the 3D trail be tried again. */
export const reset3d = (): Promise<void> => write({ starts: 0, off: false });
