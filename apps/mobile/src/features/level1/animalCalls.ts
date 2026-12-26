/**
 * What an animal says when its picture is tapped ("Moo!"). Spoken by the recorded voice for now;
 * real recordings can take over later (see docs/activity-upgrade.md, F10).
 */
const CALLS: Record<string, string> = {
  cow: 'Moo!',
  cows: 'Moo!',
  calf: 'Moo!',
  ox: 'Moo!',
  dog: 'Woof woof!',
  puppy: 'Woof woof!',
  puppies: 'Woof woof!',
  cat: 'Meow!',
  kitten: 'Meow!',
  duck: 'Quack quack!',
  ducks: 'Quack quack!',
  hen: 'Cluck cluck!',
  chicken: 'Cluck cluck!',
  lion: 'Roar!',
  lions: 'Roar!',
  tiger: 'Grr!',
  bear: 'Grr!',
  sheep: 'Baa!',
  goat: 'Maa!',
  pig: 'Oink oink!',
  frog: 'Ribbit!',
  bee: 'Buzz buzz!',
  bees: 'Buzz buzz!',
  owl: 'Hoot hoot!',
  owls: 'Hoot hoot!',
  bird: 'Tweet tweet!',
  birds: 'Tweet tweet!',
  sparrow: 'Tweet tweet!',
  crow: 'Caw caw!',
  parrot: 'Squawk!',
  horse: 'Neigh!',
  pigeon: 'Coo coo!',
  monkey: 'Ooh ooh, aah aah!',
  monkeys: 'Ooh ooh, aah aah!',
};

/** The call for a picture word ("black crow" -> "Caw caw!"), or undefined for non-animals. */
export function animalCall(word: string | undefined): string | undefined {
  if (!word) return undefined;
  const last = word.trim().toLowerCase().split(/\s+/).pop() ?? '';
  return CALLS[last];
}

/** Every call, for the voice line list. */
export const ANIMAL_CALL_LINES = [...new Set(Object.values(CALLS))];
