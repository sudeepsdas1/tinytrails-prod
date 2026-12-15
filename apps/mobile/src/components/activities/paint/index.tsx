import { DrawPad } from '../kit/DrawPad';
import type { ActivityProps } from '../types';

export function Paint(props: ActivityProps) {
  return <DrawPad {...props} />;
}
