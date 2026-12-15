import { Platform } from 'react-native';
import { env } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';

// Loaded lazily: the native module exists only in a build that includes Firebase (not in Expo Go).
/* eslint-disable @typescript-eslint/no-require-imports */
function messaging() {
  try {
    return require('@react-native-firebase/messaging') as typeof import('@react-native-firebase/messaging');
  } catch {
    return null;
  }
}

/* eslint-enable @typescript-eslint/no-require-imports */

async function send(method: 'PUT' | 'DELETE', token: string): Promise<boolean> {
  if (!env.apiBaseUrl) return false;
  const { data } = await getSupabase().auth.getSession();
  const jwt = data.session?.access_token;
  if (!jwt) return false;
  const res = await fetch(`${env.apiBaseUrl.replace(/\/$/, '')}/v1/push-tokens`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ token, platform: Platform.OS === 'ios' ? 'ios' : 'android' }),
  });
  return res.ok;
}

/**
 * Registers this phone for server pushes (a parent's device token; never linked to a child). Safe to
 * call often: does nothing when Firebase or the API is not configured. Returns a function that stops
 * listening for token refreshes.
 */
export async function registerForPush(): Promise<(() => void) | null> {
  const m = messaging();
  if (!m || !env.apiBaseUrl) return null;
  try {
    const instance = m.getMessaging();
    const status = await m.requestPermission(instance);
    if (status < 1) return null; // denied
    const token = await m.getToken(instance);
    await send('PUT', token);
    return m.onTokenRefresh(instance, (t: string) => void send('PUT', t));
  } catch {
    return null; // Firebase not configured in this build
  }
}

export async function unregisterPush(): Promise<void> {
  const m = messaging();
  if (!m || !env.apiBaseUrl) return;
  try {
    const token = await m.getToken(m.getMessaging());
    await send('DELETE', token);
  } catch {
    // nothing to remove
  }
}
