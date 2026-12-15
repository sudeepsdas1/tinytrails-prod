/** One place to read the time, so screens stay pure and tests can replace it. */
export const clock = {
  /** Local calendar date, "YYYY-MM-DD". */
  today(): string {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  },
  nowIso(): string {
    return new Date().toISOString();
  },
};
