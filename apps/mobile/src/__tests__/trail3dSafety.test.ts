import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  canTry3d,
  describe3d,
  markBroken,
  markStarting,
  markStopped,
  markWorking,
  read3dState,
  reset3d,
} from '@/features/trail3d/safety';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('3D trail guard', () => {
  it('tries 3D on a new phone', async () => {
    expect(await canTry3d()).toBe(true);
  });

  it('does not count leaving the trail early as a crash', async () => {
    await markStarting();
    await markStopped();
    expect(await canTry3d()).toBe(true);
  });

  it('skips 3D for one launch after a crash, then tries again', async () => {
    await markStarting(); // the app dies here
    expect(await canTry3d()).toBe(false);
    expect(await canTry3d()).toBe(true);
  });

  it('turns 3D off after two crashes in a row and says why', async () => {
    await markStarting();
    await canTry3d();
    await markStarting();
    expect(await canTry3d()).toBe(false);
    expect(await canTry3d()).toBe(false);
    expect(describe3d(await read3dState())).toMatch(/closed while the 3D trail was starting \(2 times\)/);
  });

  it('forgets crashes once 3D has drawn', async () => {
    await markStarting();
    await canTry3d();
    await markStarting();
    await markWorking();
    await markStarting();
    expect(await canTry3d()).toBe(false);
    expect((await read3dState()).off).toBe(false);
    expect(describe3d(await read3dState())).toMatch(/^On/);
  });

  it('keeps the reason for a caught failure, and the reset turns 3D back on', async () => {
    await markBroken('Drawing failed: boom');
    expect(await canTry3d()).toBe(false);
    expect(describe3d(await read3dState())).toBe('Off: Drawing failed: boom');
    await reset3d();
    expect(await canTry3d()).toBe(true);
  });

  it('keeps 3D on after a caught failure on a phone where it has worked', async () => {
    await markStarting();
    await markWorking();
    await markBroken('Drawing failed: low memory');
    expect(await canTry3d()).toBe(true);
    expect(describe3d(await read3dState())).toBe('On: works on this phone. Last problem: Drawing failed: low memory');
  });

  it('allows three interrupted starts before turning 3D off where it has worked', async () => {
    await markStarting();
    await markWorking();
    for (let k = 0; k < 2; k += 1) {
      await markStarting(); // the app is closed while 3D starts
      expect(await canTry3d()).toBe(false);
      expect((await read3dState()).off).toBe(false);
    }
    await markStarting();
    expect(await canTry3d()).toBe(false);
    expect((await read3dState()).off).toBe(true);
  });
});
