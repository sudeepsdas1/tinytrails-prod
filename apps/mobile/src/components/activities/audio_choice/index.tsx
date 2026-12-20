import { listeningCue } from '@/features/audio/listening';
import { ChoiceRounds } from '../kit/ChoiceRounds';
import type { Item } from '../kit/items';
import type { ActivityProps } from '../types';

/** The words said for one round: the prompt, then an animal noise or the thing's name. */
export function soundPrompt(prompt: string, label: string): string {
  const cue = listeningCue(label);
  if (cue?.voice) return `${prompt} ${cue.voice}`;
  if (cue?.clip && !cue.named) return prompt;
  return `${prompt} ${label}.`;
}

/**
 * The child taps the picture that made the sound. See features/audio/listening.ts for which
 * labels play a sound, which are voiced ("Moo!") and which are simply named.
 */
export function AudioChoice(props: ActivityProps) {
  const { line, topic } = props;
  const prompt = () => line(topic.voice.prompt ?? 'Listen!');

  const speakTarget = (target: Item) => soundPrompt(prompt(), target.label);

  const soundFor = (target: Item) => listeningCue(target.label)?.clip;

  return <ChoiceRounds {...props} speakTarget={speakTarget} soundFor={soundFor} />;
}
