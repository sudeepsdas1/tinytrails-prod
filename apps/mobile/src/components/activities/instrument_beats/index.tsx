import { Pads } from '../kit/Pads';
import type { ActivityProps } from '../types';

export function InstrumentBeats(props: ActivityProps) {
  return <Pads {...props} mode="beats" />;
}
