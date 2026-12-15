/** Parental gate: a multiplication question that a 2 to 4 year old cannot answer. */
export interface Challenge {
  a: number;
  b: number;
  answer: number;
  text: string;
}

export const MAX_ATTEMPTS = 3;
export const LOCKOUT_MS = 30_000;

export function createChallenge(random: () => number = Math.random): Challenge {
  const pick = () => 6 + Math.floor(random() * 4); // 6..9
  const a = pick();
  const b = pick();
  return { a, b, answer: a * b, text: `What is ${a} × ${b}?` };
}

export function isCorrect(challenge: Challenge, input: string): boolean {
  return /^\d{1,3}$/.test(input) && Number.parseInt(input, 10) === challenge.answer;
}
