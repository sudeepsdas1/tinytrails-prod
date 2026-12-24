import { isMuted } from '@/features/audio/mute';
import { lineSeconds, playRecordedLine, stopRecordedLine } from '@/features/audio/voice';

/**
 * How long a line stays up when there is no recording to time it (not uploaded yet, offline the
 * first time, or sound off): a comfortable reading-aloud pace for a toddler, never under 2.5 s.
 */
export function readingSeconds(line: string): number {
  const words = line.split(/\s+/).filter(Boolean).length;
  return Math.max(2.5, 0.9 + words * 0.42);
}

/** How long the line will take: the recording's length if there is one, else reading time. */
export const lineLength = (line: string): number => lineSeconds(line) ?? readingSeconds(line);

/**
 * Says one line of a rhyme or story in the recorded voice and calls `onEnd` once, when it has
 * finished. With no recording (or sound off) it stays quiet and calls `onEnd` after the reading
 * time, so the pictures and captions still move on. Returns a function that stops it.
 */
export function narrate(line: string, onEnd: () => void): () => void {
  let over = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const finish = () => {
    if (over) return;
    over = true;
    if (timer) clearTimeout(timer);
    onEnd();
  };
  const quietly = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(finish, readingSeconds(line) * 1000);
  };
  // A clip that cannot be fetched reports onFail and then onEnd; the line then keeps its reading time.
  let failed = false;
  const playing =
    !isMuted() &&
    playRecordedLine(line, {
      onFail: () => {
        failed = true;
        quietly();
      },
      onEnd: () => {
        if (!failed) setTimeout(finish, 350);
      },
    });
  if (!playing) quietly();
  else {
    // A safety net in case the player never reports the end.
    const most = (lineSeconds(line) ?? readingSeconds(line)) * 1000 + 4000;
    timer = setTimeout(finish, most);
  }
  return () => {
    over = true;
    if (timer) clearTimeout(timer);
    stopRecordedLine();
  };
}
