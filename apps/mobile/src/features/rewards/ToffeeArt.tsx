import { Image } from 'expo-image';
import { TOFFEE_SPIN, TOFFEE_STILL, type ToffeeColour } from './art';

/** A 3D toffee picture: still, or spinning (an animated WebP that loops). */
export function ToffeeArt({ colour, size, spinning = false }: { colour: ToffeeColour; size: number; spinning?: boolean }) {
  return (
    <Image
      source={spinning ? TOFFEE_SPIN[colour] : TOFFEE_STILL[colour]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
