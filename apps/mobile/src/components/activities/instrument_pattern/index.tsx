import { Pads } from '../kit/Pads';
import type { ActivityProps } from '../types';

export function InstrumentPattern(props: ActivityProps) {
  return <Pads {...props} mode="pattern" />;
}
