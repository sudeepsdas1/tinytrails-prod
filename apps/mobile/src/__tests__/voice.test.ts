import { pickVoice } from '@/features/voice/speak';

const v = (identifier: string, language = 'en-US', quality = 'Enhanced') => ({
  identifier,
  language,
  quality,
});

describe('choosing the phone voice', () => {
  it('takes an offline voice of the chosen accent, not the flat or online ones', () => {
    const voices = [
      v('en-US-language'),
      v('en-us-x-sfg-network'),
      v('en-us-x-tpf-local'),
      v('en-gb-x-gba-local', 'en-GB'),
    ];
    expect(pickVoice(voices, 'en-US')).toBe('en-us-x-tpf-local');
    expect(pickVoice(voices, 'en-GB')).toBe('en-gb-x-gba-local');
  });

  it('leaves the choice to the phone when nothing suits', () => {
    expect(pickVoice([v('en-US-language')], 'en-US')).toBeUndefined();
    expect(pickVoice([], 'en-IN')).toBeUndefined();
  });
});
