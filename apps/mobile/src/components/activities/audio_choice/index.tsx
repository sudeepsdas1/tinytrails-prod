import { ChoiceRounds } from '../kit/ChoiceRounds';
import type { ActivityProps } from '../types';

/**
 * The child taps the picture that made the sound. The recorded sound effects are not produced yet
 * (assets_manifest.csv lists them), so until they exist the voice names the sound instead.
 */
export function AudioChoice(props: ActivityProps) {
  return (
    <ChoiceRounds
      {...props}
      speakTarget={(target) =>
        `${props.line(props.topic.voice.prompt ?? 'Listen!')} ${target.label}.`
      }
    />
  );
}
