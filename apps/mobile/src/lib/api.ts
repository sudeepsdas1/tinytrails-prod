import { env } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';

export class ApiUnavailable extends Error {
  constructor() {
    super('The Tiny Trails server is not set up for this build yet.');
    this.name = 'ApiUnavailable';
  }
}

/** Calls the Tiny Trails API as the signed-in parent. Throws ApiUnavailable when no API is configured. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!env.apiBaseUrl) throw new ApiUnavailable();
  const { data } = await getSupabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Please sign in again.');
  return fetch(`${env.apiBaseUrl.replace(/\/$/, '')}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });
}
