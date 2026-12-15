import { MatchBoard } from '../kit/MatchBoard';
import type { ActivityProps } from '../types';

export function DragMatch(props: ActivityProps) {
  return <MatchBoard {...props} />;
}
