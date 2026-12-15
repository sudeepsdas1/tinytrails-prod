import { Platform } from 'react-native';
import { env, isGoogleConfigured } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';

export class AuthCancelled extends Error {
  constructor() {
    super('cancelled');
    this.name = 'AuthCancelled';
  }
}

export class AuthUnavailable extends Error {}

/** Emails a one-time code. Creates the parent account the first time. */
export async function requestEmailCode(email: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true },
  });
  if (error) throw error;
}

export async function verifyEmailCode(email: string, code: string): Promise<void> {
  const { error } = await getSupabase().auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: code.trim(),
    type: 'email',
  });
  if (error) throw error;
}

export async function signInWithGoogle(): Promise<void> {
  if (!isGoogleConfigured) throw new AuthUnavailable('Google sign-in is not set up yet.');
  let module: typeof import('@react-native-google-signin/google-signin');
  try {
    // Loaded on demand: the native module does not exist in Expo Go.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    module = require('@react-native-google-signin/google-signin');
  } catch {
    throw new AuthUnavailable('Google sign-in needs the installed app build, not Expo Go.');
  }
  const { GoogleSignin } = module;
  GoogleSignin.configure({
    webClientId: env.googleWebClientId,
    iosClientId: env.googleIosClientId || undefined,
  });
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices();
  const result = await GoogleSignin.signIn();
  if (result.type !== 'success' || !result.data.idToken) throw new AuthCancelled();
  const { error } = await getSupabase().auth.signInWithIdToken({
    provider: 'google',
    token: result.data.idToken,
  });
  if (error) throw error;
}

export async function isAppleAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    const Apple = await import('expo-apple-authentication');
    return await Apple.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function signInWithApple(): Promise<void> {
  const Apple = await import('expo-apple-authentication');
  try {
    const credential = await Apple.signInAsync({
      requestedScopes: [Apple.AppleAuthenticationScope.EMAIL],
    });
    if (!credential.identityToken) throw new AuthUnavailable('Apple did not return a token.');
    const { error } = await getSupabase().auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });
    if (error) throw error;
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') throw new AuthCancelled();
    throw e;
  }
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
}
