import { PatternNext } from '../pattern';
import type { ActivityProps } from '../types';

export function Sequence(props: ActivityProps) {
  return <PatternNext {...props} />;
}
