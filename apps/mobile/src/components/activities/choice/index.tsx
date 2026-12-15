import { ChoiceRounds } from '../kit/ChoiceRounds';
import type { ActivityProps } from '../types';

/** One prompt, 2 to 4 big picture options. Wrong answers get a gentle retry; no penalty. */
export function Choice(props: ActivityProps) {
  return <ChoiceRounds {...props} />;
}
