import { useEffect, useState } from 'react';

/** How long after the start before the hand first shows, and how long a quiet spell is after that. */
export const HAND_FIRST_MS = 900;
export const HAND_IDLE_MS = 5000;

/**
 * When to show the pointing hand: soon after the game starts, then again after 5 seconds with no
 * touch, again and again while nothing happens. `moment` changes on every touch (that hides the
 * hand and restarts the wait); `done` is called when a demo has played.
 */
export function useHandCue(moment: string | number, paused = false): { show: boolean; done: () => void } {
  const [initial] = useState(moment);
  const [cycle, setCycle] = useState(0);
  const [shownFor, setShownFor] = useState('');
  const key = `${String(moment)}:${cycle}`;
  useEffect(() => {
    if (paused) return;
    const first = moment === initial && cycle === 0;
    const id = setTimeout(() => setShownFor(key), first ? HAND_FIRST_MS : HAND_IDLE_MS);
    return () => clearTimeout(id);
  }, [key, paused, moment, initial, cycle]);
  return { show: shownFor === key && !paused, done: () => setCycle((c) => c + 1) };
}
