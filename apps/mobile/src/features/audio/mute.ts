import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** The mute switch on child screens. Silences the voice and the sound effects; remembered. */
interface MuteState {
  muted: boolean;
  toggle: () => void;
}

export const useMute = create<MuteState>()(
  persist(
    (set) => ({
      muted: false,
      toggle: () => set((s) => ({ muted: !s.muted })),
    }),
    { name: 'tinytrails-mute-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Read outside React (audio helpers). */
export const isMuted = (): boolean => useMute.getState().muted;
