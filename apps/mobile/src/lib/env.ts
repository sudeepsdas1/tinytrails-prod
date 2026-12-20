import * as Updates from 'expo-updates';

// Expo only inlines EXPO_PUBLIC_* variables when they are referenced literally, so no dynamic lookup here.
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
  /** "true" in test builds: shows Testing tools under Grown-ups. Leave unset for store releases. */
  devMenu: process.env.EXPO_PUBLIC_DEV_MENU ?? '',
  /** Where the recorded voice lines are hosted. Defaults to the Supabase `voice` bucket. */
  voiceBaseUrl: process.env.EXPO_PUBLIC_VOICE_BASE_URL ?? '',
  /** "true" opens every chapter in local development. Test builds get this from their channel. */
  unlockAll: process.env.EXPO_PUBLIC_UNLOCK_ALL ?? '',
};

/**
 * Weekly unlock (days open a week at a time). Off by default: every day is open. Set
 * EXPO_PUBLIC_WEEKLY_UNLOCK=true to bring the old rule back.
 */
export const WEEKLY_UNLOCK = process.env.EXPO_PUBLIC_WEEKLY_UNLOCK === 'true';

const PLACEHOLDER = /^YOUR_/;
const isSet = (v: string) => v.length > 0 && !PLACEHOLDER.test(v);

export const isSupabaseConfigured = isSet(env.supabaseUrl) && isSet(env.supabasePublishableKey);
export const isGoogleConfigured = isSet(env.googleWebClientId);

export const isDevMenuEnabled = __DEV__ || env.devMenu === 'true';
/** Builds and updates on the `preview` channel are for testing; `production` unlocks weekly. */
export const isEveryDayOpen = env.unlockAll === 'true' || Updates.channel === 'preview';
