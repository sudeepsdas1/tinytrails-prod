import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import { env, isSupabaseConfigured } from './env';
import { chunkedSecureStorage } from './secureStorage';

let client: SupabaseClient | null = null;

export class NotConfiguredError extends Error {
  constructor() {
    super('Supabase is not configured. Fill in apps/mobile/.env (see .env.example).');
    this.name = 'NotConfiguredError';
  }
}

/** Created lazily so a missing .env shows a friendly screen instead of crashing at import. */
export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new NotConfiguredError();
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        storage: chunkedSecureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
    // Refresh tokens only while the app is in the foreground (saves battery and avoids races).
    AppState.addEventListener('change', (state) => {
      if (!client) return;
      if (state === 'active') void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    });
  }
  return client;
}

/** Turns any thrown error into a short message a parent can act on. */
export function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? '');
  if (error instanceof NotConfiguredError) return 'The app is not connected to its server yet.';
  if (/network|fetch|timeout|offline|failed to connect/i.test(message)) {
    return 'We could not reach the internet. Check your connection and try again.';
  }
  if (/rate limit|too many/i.test(message))
    return 'Too many tries. Please wait a minute and try again.';
  if (/expired|invalid.*(token|code)|otp/i.test(message))
    return 'That code did not work. Check it or ask for a new one.';
  return 'Something went wrong. Please try again.';
}
