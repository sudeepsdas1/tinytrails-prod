import { useCallback, useEffect } from 'react';
import { prepareVoice } from '@/features/audio/voice';
import { useActiveChild, useParentSettings } from '@/features/profiles/hooks';
import { hush, speak } from './speak';

/** Speaks lines in the recorded voice at the parent's chosen speed; goes quiet when the screen closes. */
export function useVoice() {
  const { data } = useParentSettings();
  const accent = data?.voice_accent ?? 'en-US';
  const speed = data?.voice_speed ?? 'gentle';
  const childName = useActiveChild().active?.first_name;
  /** Says a line once; it waits for the current line instead of cutting it off. */
  const say = useCallback(
    (text: string) => {
      if (text) speak(text, accent, speed, childName);
    },
    [accent, speed, childName],
  );
  /** Says a line now, stopping whatever is playing (a new question, the "say it again" button). */
  const sayNow = useCallback(
    (text: string) => {
      if (text) speak(text, accent, speed, childName, { interrupt: true });
    },
    [accent, speed, childName],
  );
  useEffect(() => {
    void prepareVoice();
  }, []);
  useEffect(
    () => () => {
      hush();
    },
    [],
  );
  return { say, sayNow };
}
