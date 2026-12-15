import { ParentCardStep } from '@/features/player/ParentCardStep';
import type { ActivityProps } from '../types';

/** The activity itself is a card for the grown-up. "Later" still counts toward the streak. */
export function ParentCardActivity({ topic, say, onDone }: ActivityProps) {
  if (!topic.parentCard) {
    onDone();
    return null;
  }
  return (
    <ParentCardStep
      card={topic.parentCard}
      say={say}
      spokenText={
        topic.parentCard.offScreen
          ? 'Look away from the screen. Your grown-up has a job for you.'
          : (topic.voice.prompt ?? '')
      }
      onFinish={(outcome) => onDone({ parentCard: outcome })}
    />
  );
}
