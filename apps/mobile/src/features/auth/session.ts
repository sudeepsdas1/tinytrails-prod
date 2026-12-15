import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { isSupabaseConfigured } from '@/lib/env';
import { getSupabase } from '@/lib/supabase';

interface SessionState {
  status: 'loading' | 'signedOut' | 'signedIn';
  userId: string | null;
  email: string | null;
  init: () => Promise<void>;
}

let subscribed = false;

const fromSession = (session: Session | null) =>
  session
    ? { status: 'signedIn' as const, userId: session.user.id, email: session.user.email ?? null }
    : { status: 'signedOut' as const, userId: null, email: null };

export const useSession = create<SessionState>((set) => ({
  status: 'loading',
  userId: null,
  email: null,
  init: async () => {
    if (!isSupabaseConfigured) {
      set({ status: 'signedOut' });
      return;
    }
    const supabase = getSupabase();
    if (!subscribed) {
      subscribed = true;
      supabase.auth.onAuthStateChange((_event, session) => set(fromSession(session)));
    }
    const { data } = await supabase.auth.getSession();
    set(fromSession(data.session));
  },
}));
