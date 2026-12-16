import type { SoundName } from './sounds';

/**
 * What the listening game does for each label in assets_manifest.csv:
 * - `clip` alone: a sound a child can recognise without the word.
 * - `clip` with `named`: the synthesised sound is not distinctive enough, so the word is said too.
 * - `voice`: animal noises are said aloud ("Moo!") because synthesised ones would confuse.
 * Anything else (teddy, leaf, sun ...) has no real sound, so the voice names it.
 */
export interface ListeningCue {
  clip?: SoundName;
  voice?: string;
  named?: boolean;
}

const clip = (name: SoundName): ListeningCue => ({ clip: name });
const clipAndName = (name: SoundName): ListeningCue => ({ clip: name, named: true });
const voice = (text: string): ListeningCue => ({ voice: text });

const CUES: Record<string, ListeningCue> = {
  doorbell: clip('doorbell'),
  phone: clip('phone'),
  clock: clip('clock'),
  'tap water': clip('tap_water'),
  rain: clip('rain'),
  'car horn': clip('car_horn'),
  train: clip('train'),
  'bicycle bell': clip('bicycle_bell'),
  drum: clip('drum'),
  bell: clip('bell'),
  shaker: clip('shaker'),
  piano: clip('piano'),
  whistle: clip('whistle'),
  car: clipAndName('car'),
  plane: clipAndName('plane'),
  ball: clipAndName('ball'),
  cup: clipAndName('cup'),
  spoon: clipAndName('spoon'),
  woof: voice('Woof, woof!'),
  dog: voice('Woof, woof!'),
  puppy: voice('Woof, woof!'),
  meow: voice('Meow, meow!'),
  kitten: voice('Meow, meow!'),
  moo: voice('Mooo!'),
  cow: voice('Mooo!'),
  quack: voice('Quack, quack!'),
  duck: voice('Quack, quack!'),
  bird: voice('Tweet, tweet!'),
  lion: voice('Roar!'),
  monkey: voice('Ooh ooh, ah ah!'),
};

export function listeningCue(label: string): ListeningCue | null {
  return CUES[label.trim().toLowerCase()] ?? null;
}
