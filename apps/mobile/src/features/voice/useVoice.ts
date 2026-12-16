import * as Speech from 'expo-speech';
import { useCallback, useEffect } from 'react';
import { prepareVoice, stopRecordedLine } from '@/features/audio/voice';
import { useActiveChild, useParentSettings } from '@/features/profiles/hooks';
import { speak } from './speak';

/** Speaks lines with the parent's chosen accent and speed, and goes quiet when the screen closes. */
export function useVoice() {
  const { data } = useParentSettings();
  const accent = data?.voice_accent ?? 'en-US';
  const speed = data?.voice_speed ?? 'gentle';
  const childName = useActiveChild().active?.first_name;
  const say = useCallback(
    (text: string) => {
      if (text) speak(text, accent, speed, childName);
    },
    [accent, speed, childName],
  );
  useEffect(() => {
    void prepareVoice();
  }, []);
  useEffect(
    () => () => {
      void Speech.stop();
      stopRecordedLine();
    },
    [],
  );
  return { say };
}
