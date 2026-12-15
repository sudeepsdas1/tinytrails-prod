import { DrawPad } from '../kit/DrawPad';
import type { ActivityProps } from '../types';

export function FreeDraw(props: ActivityProps) {
  return <DrawPad {...props} />;
}
