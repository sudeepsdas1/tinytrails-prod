import { getLevel } from '@tinytrails/content';
import { listeningCue } from '@/features/audio/listening';
import { itemsOf } from '@/components/activities/kit/items';

describe('listeningCue', () => {
  it('gives the everyday sounds a clip and voices the animal noises', () => {
    expect(listeningCue('doorbell')).toEqual({ clip: 'doorbell' });
    expect(listeningCue('Moo')?.voice).toBeTruthy();
    expect(listeningCue('teddy')).toBeNull();
  });

  it('covers the first listening games in the curriculum', () => {
    const labels = getLevel(1)
      .days.flatMap((d) => d.topics)
      .filter((t) => t.component === 'audio_choice')
      .flatMap((t) => itemsOf(t).map((i) => i.label));
    expect(labels.filter((l) => listeningCue(l)).length).toBeGreaterThan(labels.length / 2);
  });
});
