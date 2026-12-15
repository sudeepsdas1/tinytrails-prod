import { render, screen, userEvent } from '@testing-library/react-native';
import { Button, Chip, TextField } from '@/components/ui';
import { AuthPanel } from '@/features/auth/AuthPanel';
import { ChildForm, isChildValid } from '@/features/onboarding/ChildForm';
import { ParentGate } from '@/features/gate/ParentGate';
import { signInWithGoogle } from '@/features/auth/auth';

jest.mock('@/features/auth/auth', () => ({
  ...jest.requireActual('@/features/auth/auth'),
  signInWithGoogle: jest.fn().mockResolvedValue(undefined),
  signInWithApple: jest.fn(),
  isAppleAvailable: jest.fn().mockResolvedValue(false),
}));
let mockGoogleConfigured = true;
jest.mock('@/lib/env', () => ({
  env: {},
  get isGoogleConfigured() {
    return mockGoogleConfigured;
  },
  isSupabaseConfigured: true,
}));

const user = () => userEvent.setup();

describe('ui components', () => {
  it('Button calls onPress, and not when disabled or loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Go" onPress={onPress} />);
    await user().press(screen.getByRole('button', { name: 'Go' }));
    expect(onPress).toHaveBeenCalledTimes(1);

    const blocked = jest.fn();
    await render(<Button label="Off" onPress={blocked} disabled />);
    await user().press(screen.getByRole('button', { name: 'Off' }));
    expect(blocked).not.toHaveBeenCalled();

    await render(<Button label="Busy" onPress={blocked} loading />);
    await user().press(screen.getByRole('button', { name: 'Busy' }));
    expect(blocked).not.toHaveBeenCalled();
  });

  it('Chip reports its selected state to accessibility tools', async () => {
    await render(<Chip label="Gentle" selected onPress={() => {}} />);
    expect(screen.getByRole('radio', { name: 'Gentle' })).toBeSelected();
  });

  it('TextField shows an error message', async () => {
    await render(
      <TextField
        label="Email"
        value=""
        onChangeText={() => {}}
        error="Please type your email address."
      />,
    );
    expect(screen.getByText('Please type your email address.')).toBeTruthy();
  });
});

describe('ParentGate', () => {
  beforeEach(() => jest.spyOn(Math, 'random').mockReturnValue(0.5)); // always 8 × 8
  afterEach(() => jest.restoreAllMocks());

  const tap = async (keys: string[]) => {
    const u = user();
    for (const k of keys) await u.press(screen.getByRole('button', { name: k }));
  };

  it('lets a grown-up in with the right answer', async () => {
    const onPass = jest.fn();
    await render(<ParentGate onPass={onPass} onCancel={() => {}} />);
    expect(screen.getByText('What is 8 × 8?')).toBeTruthy();
    await tap(['6', '4', 'Check answer']);
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('keeps a wrong answer out and asks a fresh question', async () => {
    const onPass = jest.fn();
    await render(<ParentGate onPass={onPass} onCancel={() => {}} />);
    await tap(['1', '2', 'Check answer']);
    expect(onPass).not.toHaveBeenCalled();
    expect(screen.getByText('Not quite. Here is a new question.')).toBeTruthy();
  });

  it('locks the keypad after three wrong answers', async () => {
    const onPass = jest.fn();
    await render(<ParentGate onPass={onPass} onCancel={() => {}} />);
    for (let i = 0; i < 3; i++) await tap(['1', 'Check answer']);
    expect(screen.getByText(/Too many tries/)).toBeTruthy();
    await tap(['6', '4', 'Check answer']); // even the right answer is ignored while locked
    expect(onPass).not.toHaveBeenCalled();
  });

  it('calls onCancel', async () => {
    const onCancel = jest.fn();
    await render(<ParentGate onPass={() => {}} onCancel={onCancel} />);
    await tap(['Cancel']);
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('ChildForm', () => {
  it('only accepts a valid name with an age Tiny Trails supports', () => {
    const ok = {
      name: 'Mia',
      month: 6,
      year: new Date().getFullYear() - 2,
      buddy: 'lion' as const,
    };
    expect(isChildValid(ok)).toBe(true);
    expect(isChildValid({ ...ok, name: '' })).toBe(false);
    expect(isChildValid({ ...ok, month: null })).toBe(false);
    expect(isChildValid({ ...ok, year: new Date().getFullYear() - 5 })).toBe(false);
  });

  it('explains when a child is too old', async () => {
    const values = {
      name: 'Max',
      month: 1,
      year: new Date().getFullYear() - 5,
      buddy: 'fox' as const,
    };
    await render(<ChildForm values={values} onChange={() => {}} />);
    expect(screen.getByText(/up to 4 years old/)).toBeTruthy();
  });

  it('reports a chosen month', async () => {
    const onChange = jest.fn();
    await render(
      <ChildForm
        values={{ name: '', month: null, year: null, buddy: 'lion' }}
        onChange={onChange}
      />,
    );
    await user().press(screen.getByRole('radio', { name: 'Mar' }));
    expect(onChange).toHaveBeenCalledWith({ month: 3 });
  });
});

describe('AuthPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGoogleConfigured = true;
  });

  it('offers no email or code sign-in', async () => {
    await render(<AuthPanel onSignedIn={() => {}} />);
    expect(screen.queryByLabelText('Your email address')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Email me a code' })).toBeNull();
  });

  it('signs in with Google, then continues', async () => {
    const onSignedIn = jest.fn();
    await render(<AuthPanel onSignedIn={onSignedIn} />);
    await user().press(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it('shows a friendly message when the network fails', async () => {
    (signInWithGoogle as jest.Mock).mockRejectedValueOnce(new Error('Network request failed'));
    await render(<AuthPanel onSignedIn={() => {}} />);
    await user().press(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(await screen.findByText(/could not reach the internet/)).toBeTruthy();
  });

  it('hides the Google button when Google is not configured', async () => {
    mockGoogleConfigured = false;
    await render(<AuthPanel onSignedIn={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Continue with Google' })).toBeNull();
  });
});
