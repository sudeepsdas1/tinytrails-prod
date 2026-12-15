import type { Topic } from '@tinytrails/content';

type Params = Topic['params'];

export function num(p: Params, key: string, fallback: number): number {
  const v = p[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
export function str(p: Params, key: string, fallback = ''): string {
  const v = p[key];
  return typeof v === 'string' ? v : fallback;
}
export function bool(p: Params, key: string, fallback = false): boolean {
  const v = p[key];
  return typeof v === 'boolean' ? v : fallback;
}
export function strList(p: Params, key: string): string[] {
  const v = p[key];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}
/** Age 2 is level 1 and age 3 is level 2 (topic ids look like a2-d001-t1). */
export const levelOf = (topic: Topic): 1 | 2 => (topic.id.startsWith('a3') ? 2 : 1);
