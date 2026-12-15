import { ageInMonths, birthYearOptions, checkAge, describeAge } from '@/features/onboarding/age';
import {
  formatTime,
  shiftTime,
  validateChildName,
  validateEmail,
  validateOtp,
} from '@/features/onboarding/validation';
import { createChallenge, isCorrect } from '@/features/gate/gate';
import { accentFromRegion } from '@/features/voice/speak';

const NOW = new Date(2026, 11, 16); // 16 Dec 2026

describe('age to level', () => {
  it('counts whole months', () => {
    expect(ageInMonths(12, 2024, NOW)).toBe(24);
    expect(ageInMonths(11, 2024, NOW)).toBe(25);
  });
  it('puts a 2-year-old in level 1 and a 3-year-old in level 2', () => {
    expect(checkAge(6, 2024, NOW)).toMatchObject({ status: 'ok', level: 1 });
    expect(checkAge(6, 2023, NOW)).toMatchObject({ status: 'ok', level: 2 });
    expect(checkAge(12, 2023, NOW)).toMatchObject({ status: 'ok', level: 2 }); // exactly 36 months
    expect(checkAge(1, 2024, NOW)).toMatchObject({ status: 'ok', level: 1 }); // 35 months
  });
  it('adds a note for toddlers under 24 months but still allows them', () => {
    const r = checkAge(3, 2025, NOW); // 21 months
    expect(r).toMatchObject({ status: 'ok', level: 1 });
    expect(r.status === 'ok' && r.note).toBeTruthy();
  });
  it('rejects too young, too old, future and missing dates', () => {
    expect(checkAge(9, 2025, NOW).status).toBe('too_young'); // 15 months
    expect(checkAge(1, 2021, NOW).status).toBe('too_old'); // 71 months
    expect(checkAge(12, 2027, NOW).status).toBe('invalid');
    expect(checkAge(null, 2024, NOW).status).toBe('invalid');
    expect(checkAge(13, 2024, NOW).status).toBe('invalid');
  });
  it('describes ages in words', () => {
    expect(describeAge(24)).toBe('2 years old');
    expect(describeAge(27)).toBe('2 years and 3 months old');
    expect(describeAge(12)).toBe('1 year old');
    expect(describeAge(8)).toBe('8 months old');
  });
  it('offers six birth years, newest first', () => {
    expect(birthYearOptions(NOW)).toEqual([2026, 2025, 2024, 2023, 2022, 2021]);
  });
});

describe('validation', () => {
  it('accepts normal names and nicknames', () => {
    for (const n of ['Mia', 'Ava-Rose', "D'Arcy", 'Zoë', 'आरव', 'Mini 2', '  Noah  ']) {
      expect(validateChildName(n)).toBeNull();
    }
  });
  it('rejects empty, long and symbol-filled names', () => {
    expect(validateChildName('')).not.toBeNull();
    expect(validateChildName('   ')).not.toBeNull();
    expect(validateChildName('a'.repeat(31))).not.toBeNull();
    expect(validateChildName('mia@example.com')).not.toBeNull();
    expect(validateChildName('<script>')).not.toBeNull();
  });
  it('validates email and code', () => {
    expect(validateEmail('parent@example.com')).toBeNull();
    for (const e of ['', 'nope', 'a@b', 'a b@c.com']) expect(validateEmail(e)).not.toBeNull();
    expect(validateOtp('123456')).toBeNull();
    expect(validateOtp('12345')).not.toBeNull();
    expect(validateOtp('abcdef')).not.toBeNull();
  });
  it('formats and shifts times across midnight', () => {
    expect(formatTime('18:30')).toBe('6:30 PM');
    expect(formatTime('00:05')).toBe('12:05 AM');
    expect(formatTime('12:00')).toBe('12:00 PM');
    expect(shiftTime('23:50', 15)).toBe('00:05');
    expect(shiftTime('00:10', -15)).toBe('23:55');
  });
});

describe('parental gate', () => {
  it('makes questions a toddler cannot answer', () => {
    for (let i = 0; i < 200; i++) {
      const c = createChallenge();
      expect(c.a).toBeGreaterThanOrEqual(6);
      expect(c.b).toBeLessThanOrEqual(9);
      expect(c.answer).toBe(c.a * c.b);
      expect(c.text).toContain('×');
    }
  });
  it('accepts only the right whole number', () => {
    const c = createChallenge(() => 0.5); // picks 8 and 8
    expect(c.answer).toBe(64);
    expect(isCorrect(c, '64')).toBe(true);
    for (const wrong of ['63', '', '064x', '6 4', '-64', '64.0', '1064'])
      expect(isCorrect(c, wrong)).toBe(false);
  });
});

describe('voice accent', () => {
  it('follows the device region', () => {
    expect(accentFromRegion('IN')).toBe('en-IN');
    expect(accentFromRegion('GB')).toBe('en-GB');
    expect(accentFromRegion('FR')).toBe('en-US');
    expect(accentFromRegion(null)).toBe('en-US');
  });
});
