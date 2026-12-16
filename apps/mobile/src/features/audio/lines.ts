/** Text handling for recorded lines. Must match tools/voice/generate.py. */

const SENTENCE = /[^.!?]+(?:[.!?]+["'”’)]*|$)/g;

export function sentencesOf(text: string): string[] {
  return (text.match(SENTENCE) ?? []).map((s) => s.trim()).filter((s) => /[A-Za-z0-9]/.test(s));
}

export const clipKey = (sentence: string): string =>
  sentence
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A child's name cannot be recorded in advance, so this takes it out where the sentence still
 * reads well without it: "Well done, Mia!", "Hi Mia!" and "Mia, can you wave?".
 */
export function withoutName(text: string, name: string): string {
  if (!name) return text;
  const n = escape(name);
  return text
    .replace(new RegExp(`(,\\s*|\\b(Hi|Hello|Bye)\\s+)${n}(?=[!.?,])`, 'g'), '$2')
    .replace(
      new RegExp(`(^|[.!?]\\s+)${n},\\s*(\\p{L})`, 'gu'),
      (_m, start: string, first: string) => start + first.toUpperCase(),
    );
}
