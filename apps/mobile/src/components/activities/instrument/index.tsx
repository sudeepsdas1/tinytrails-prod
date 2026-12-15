import { Pads } from '../kit/Pads';
import type { ActivityProps } from '../types';

export function Instrument(props: ActivityProps) {
  return <Pads {...props} mode="request" />;
}
