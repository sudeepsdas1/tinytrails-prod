import { MatchBoard } from '../kit/MatchBoard';
import type { ActivityProps } from '../types';

/** Build a picture from pieces: each piece goes onto its outline. */
export function DragBuild(props: ActivityProps) {
  return <MatchBoard {...props} />;
}
