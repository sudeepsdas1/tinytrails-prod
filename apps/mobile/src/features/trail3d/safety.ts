import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Crash-loop guard for the 3D trail.
 *
 * Before the 3D view starts, `starting` is saved. It is cleared as soon as 3D has drawn a few
 * frames, and also when the trail closes normally (another screen, app in the background), since
 * that was not a crash. Only if the app dies while 3D is starting (a native crash the error
 * boundary cannot catch) is `starting` still set at the next launch: then that launch uses the flat
 * trail, and 3D is tried once more on the launch after. Two crashes in a row turn 3D off (three
 * on a phone where 3D has already worked: there a closed app is more likely a parent swiping it
 * away than a crash).
 *
 * A JavaScript error caught in the GL loop turns 3D off on a phone where it never worked. Where it
 * has worked, the error is most likely a passing one (low memory), so only that visit falls back to
 * the flat trail (home.tsx first starts 3D once more). Every reason is saved and shown in
 * Grown-ups > Testing tools ("3D trail"), which can also turn 3D back on.
 *
 * v2: phones that the first guard (v1) left on the flat trail try 3D again.
 */
// v3: builds up to da84d07 recorded a false "off" (the lower-case JSX tag bug in home.tsx), so start fresh.
const KEY = 'tinytrails-trail3d-v3';
const CRASHES_BEFORE_OFF = 2;
const CRASHES_BEFORE_OFF_IF_WORKED = 3;

export interface Trail3dState {
  /** 3D was starting and has not drawn yet. Still set at launch = the app died while starting. */
  starting: boolean;
  /** Launches in a row that died while starting 3D. */
  crashes: number;
  /** 3D is turned off on this phone. */
  off: boolean;
  /** 3D has drawn on this phone at least once. */
  worked: boolean;
  /** Why 3D is off (or the last problem), for Testing tools. */
  reason: string | null;
}

const EMPTY: Trail3dState = { starting: false, crashes: 0, off: false, worked: false, reason: null };

export async function read3dState(): Promise<Trail3dState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as Partial<Trail3dState>) : {};
    return {
      starting: v.starting === true,
      crashes: typeof v.crashes === 'number' ? v.crashes : 0,
      off: v.off === true,
      worked: v.worked === true,
      reason: typeof v.reason === 'string' ? v.reason : null,
    };
  } catch {
    return EMPTY;
  }
}

const write = (v: Trail3dState) =>
  AsyncStorage.setItem(KEY, JSON.stringify(v)).catch(() => undefined);

/**
 * Whether this launch should try the 3D trail. Notices a crash during the last start and skips
 * 3D for this launch only (until it has crashed twice in a row).
 */
export async function canTry3d(): Promise<boolean> {
  const v = await read3dState();
  if (v.off) return false;
  if (!v.starting) return true;
  const crashes = v.crashes + 1;
  const off = crashes >= (v.worked ? CRASHES_BEFORE_OFF_IF_WORKED : CRASHES_BEFORE_OFF);
  await write({
    ...v,
    starting: false,
    crashes,
    off,
    reason: `The app closed while the 3D trail was starting (${crashes} time${crashes > 1 ? 's' : ''}).`,
  });
  return false;
}

/** Call just before the 3D view is created. */
export async function markStarting(): Promise<void> {
  const v = await read3dState();
  await write({ ...v, starting: true });
}

/** Call once the 3D view has drawn: it works on this phone. */
export async function markWorking(): Promise<void> {
  const v = await read3dState();
  await write({ ...v, starting: false, crashes: 0, worked: true });
}

/** Call when the 3D view closes normally before it drew (not a crash). */
export async function markStopped(): Promise<void> {
  const v = await read3dState();
  if (v.starting) await write({ ...v, starting: false });
}

/**
 * Call when the 3D view failed in a way we caught. On a phone where 3D never worked it stays off
 * from now on; where it has worked, the reason is only noted (the caller falls back for now).
 */
export async function markBroken(reason: string): Promise<void> {
  const v = await read3dState();
  await write({ ...v, starting: false, off: v.off || !v.worked, reason });
}

/** Testing tools: try the 3D trail again. */
export const reset3d = (): Promise<void> => write(EMPTY);

/** One line for Testing tools. */
export function describe3d(v: Trail3dState): string {
  if (v.off) return `Off: ${v.reason ?? 'unknown reason'}`;
  if (v.worked) return v.reason ? `On: works on this phone. Last problem: ${v.reason}` : 'On: the 3D trail works on this phone.';
  if (v.reason) return `On, trying again. Last problem: ${v.reason}`;
  return 'On: not shown yet.';
}
