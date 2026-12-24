/**
 * Anonymous, parent-controlled analytics and crash reports (Firebase). Rules from CLAUDE.md:
 * no child names or free text, no advertising id, parent screens and anonymous completion counts only.
 * Collection is OFF until a parent turns it on in Grown-ups, and every event goes through the
 * whitelist below, so nothing else can be sent by accident.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isDevMenuEnabled } from '@/lib/env';

export type AnalyticsEvent =
  | { name: 'parent_screen_view'; params: { screen: 'grownups' | 'add_child' | 'testing' } }
  | { name: 'chapter_completed'; params: { level: 1 | 2; day: number } }
  | { name: 'reminder_changed'; params: { enabled: boolean } }
  | { name: 'story_finished'; params: { kind: 'rhyme' | 'story'; item: string } };

interface ConsentState {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
}

/** The parent's choice, kept on the phone. */
export const useAnalyticsConsent = create<ConsentState>()(
  persist(
    (set) => ({
      enabled: false,
      setEnabled: (enabled) => {
        set({ enabled });
        void applyCollection(enabled);
      },
    }),
    {
      name: 'tinytrails-analytics-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) void applyCollection(state.enabled);
      },
    },
  ),
);

// Loaded lazily: the native modules exist only in a build that includes Firebase (not in Expo Go).
/* eslint-disable @typescript-eslint/no-require-imports */
function modules() {
  try {
    return {
      analytics:
        require('@react-native-firebase/analytics') as typeof import('@react-native-firebase/analytics'),
      crashlytics:
        require('@react-native-firebase/crashlytics') as typeof import('@react-native-firebase/crashlytics'),
    };
  } catch {
    return null;
  }
}

/* eslint-enable @typescript-eslint/no-require-imports */

/** Sends a caught error to Crashlytics when collection is on. Never throws. */
export function recordError(error: Error, where: string): void {
  if (__DEV__) console.warn(`[crash] ${where}`, error);
  const m = modules();
  if (!m) return;
  try {
    const c = m.crashlytics.getCrashlytics();
    m.crashlytics.log(c, where);
    m.crashlytics.recordError(c, error);
  } catch {
    // Firebase is not configured in this build.
  }
}

async function applyCollection(enabled: boolean): Promise<void> {
  const m = modules();
  if (!m) return;
  try {
    await m.analytics.setAnalyticsCollectionEnabled(m.analytics.getAnalytics(), enabled);
    // Test builds always send crash reports (no child data is in them), so crashes can be fixed.
    await m.crashlytics.setCrashlyticsCollectionEnabled(
      m.crashlytics.getCrashlytics(),
      enabled || isDevMenuEnabled,
    );
  } catch {
    // Firebase is not configured in this build; nothing to switch.
  }
}

/** Parameters must be numbers, booleans or short fixed words. Anything else is dropped. */
export function sanitize(
  params: Record<string, unknown>,
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (typeof v === 'number' || typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'string' && /^[a-z_]{1,24}$/.test(v)) out[k] = v;
  }
  return out;
}

export function track(event: AnalyticsEvent): void {
  if (!useAnalyticsConsent.getState().enabled) return;
  const m = modules();
  if (!m) return;
  try {
    void m.analytics.logEvent(m.analytics.getAnalytics(), event.name, sanitize(event.params));
  } catch {
    // Firebase is not configured in this build.
  }
}
