const NAME_PATTERN = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’ .-]{0,29}$/u;

/** Returns an error message, or null when the name is fine. Stored: first name or nickname only. */
export function validateChildName(raw: string): string | null {
  const name = raw.trim();
  if (name.length === 0) return 'Please type a first name or nickname.';
  if (name.length > 30) return 'Please keep it to 30 letters or fewer.';
  if (!NAME_PATTERN.test(name)) return 'Please use letters and numbers only.';
  return null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return 'Please type your email address.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email))
    return 'That does not look like an email address.';
  return null;
}

export function validateOtp(raw: string): string | null {
  return /^\d{6,8}$/.test(raw.trim()) ? null : 'Type the code from the email (numbers only).';
}

/** "18:30" -> "6:30 PM" */
export function formatTime(value: string): string {
  const [h = 0, m = 0] = value.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Moves a "HH:MM" time by a number of minutes, wrapping around midnight. */
export function shiftTime(value: string, deltaMinutes: number): string {
  const [h = 0, m = 0] = value.split(':').map(Number);
  const total = (((h * 60 + m + deltaMinutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
