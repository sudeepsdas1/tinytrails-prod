export interface LineContext {
  childName: string;
  /** voiceDefaults from the level spec, e.g. "@praise" -> lines. */
  defaults: Record<string, string[]>;
  /** Values for placeholders such as {target}. Unknown placeholders are dropped. */
  vars?: Record<string, string>;
  /** Returns an index in [0, n). Replaceable in tests. */
  pick?: (n: number) => number;
}

const randomIndex = (n: number) => Math.floor(Math.random() * n);

/** Turns a spec voice line into text to speak: picks "@..." defaults and fills placeholders. */
export function resolveLine(line: string, ctx: LineContext): string {
  let text = line;
  if (text.startsWith('@')) {
    const options = ctx.defaults[text] ?? [];
    if (options.length === 0) return '';
    text = options[(ctx.pick ?? randomIndex)(options.length)] ?? '';
  }
  text = text.replace(/\{(\w+)\}/g, (_m, key: string) => {
    if (key === 'childName') return ctx.childName;
    return ctx.vars?.[key] ?? '';
  });
  return text
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
