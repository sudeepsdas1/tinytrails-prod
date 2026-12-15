import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { VoiceAccent, VoiceSpeed } from '@/features/voice/speak';

export type ParentRole = 'mum' | 'dad' | 'grandparent' | 'caregiver' | 'other';
export type Buddy = 'lion' | 'bunny' | 'panda' | 'fox' | 'owl' | 'elephant' | 'koala' | 'tiger';
export const BUDDIES: Buddy[] = [
  'lion',
  'bunny',
  'panda',
  'fox',
  'owl',
  'elephant',
  'koala',
  'tiger',
];
export const CONSENT_VERSION = 'v1-2026-12';

export interface OnboardingDraft {
  childName: string;
  birthMonth: number | null;
  birthYear: number | null;
  buddy: Buddy;
  role: ParentRole;
  voiceAccent: VoiceAccent;
  voiceSpeed: VoiceSpeed;
  reminderEnabled: boolean;
  reminderTime: string; // HH:MM, 24 hour
  consented: boolean;
}

export const initialDraft: OnboardingDraft = {
  childName: '',
  birthMonth: null,
  birthYear: null,
  buddy: 'lion',
  role: 'other',
  voiceAccent: 'en-US',
  voiceSpeed: 'gentle',
  reminderEnabled: true,
  reminderTime: '18:30',
  consented: false,
};

interface OnboardingState {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
  reset: () => void;
}

/** The draft survives the app being closed mid-setup. It holds only the data CLAUDE.md allows. */
export const useOnboarding = create<OnboardingState>()(
  persist(
    (set) => ({
      draft: initialDraft,
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      reset: () => set({ draft: initialDraft }),
    }),
    { name: 'tinytrails-onboarding-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
