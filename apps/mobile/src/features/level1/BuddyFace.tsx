import { Illustration } from '@tinytrails/art';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeArea } from '@/components/SafeArea';
import { read3dState } from '@/features/trail3d/safety';

type FaceType = typeof import('@/features/trail3d/BuddyFace3D').BuddyFace3D;
// Capitalised on purpose (see home.tsx): the React Compiler may inline it into JSX.
let BuddyFace3DComponent: FaceType | null = null;
function loadFace(): FaceType | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    BuddyFace3DComponent ??= (require('@/features/trail3d/BuddyFace3D') as typeof import('@/features/trail3d/BuddyFace3D')).BuddyFace3D;
    return BuddyFace3DComponent;
  } catch {
    return null;
  }
}

/**
 * The buddy's face at the top of a day: in 3D where the 3D trail works on this phone, otherwise
 * the flat picture. 3D code is loaded only after that check, as on the trail.
 */
export function BuddyFace({ buddy, size, background }: { buddy: string; size: number; background: string }) {
  const [mode, setMode] = useState<'checking' | '3d' | 'flat'>('checking');
  useEffect(() => {
    let live = true;
    void read3dState().then((v) => {
      const ok = !v.off && !v.starting && loadFace() !== null;
      if (live) setMode(ok ? '3d' : 'flat');
    });
    return () => {
      live = false;
    };
  }, []);
  const flat = <Illustration slug={`buddy_${buddy}`} size={size} />;
  const Face = BuddyFace3DComponent;
  // An empty space of the same size for the few milliseconds the check takes.
  if (mode === 'checking') return <View style={{ width: size, height: size }} />;
  if (mode === 'flat' || !Face) return flat;
  return (
    <SafeArea name="buddy face" fallback={flat} onError={() => setMode('flat')}>
      <Face buddy={buddy} size={size} background={background} onFail={() => setMode('flat')} />
    </SafeArea>
  );
}
