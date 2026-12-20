import { z } from 'zod';

/** The 25 screen types used by the Level 1 (age 2) month files. */
export const LEVEL1_COMPONENTS = [
  'audio_choice',
  'brain_game',
  'bubble_pop',
  'choice',
  'count_tap',
  'drag_build',
  'drag_match',
  'drag_sort',
  'fine_motor_game',
  'free_draw',
  'instrument',
  'instrument_beats',
  'jigsaw',
  'memory_pairs',
  'move_timer',
  'paint',
  'parent_card',
  'peekaboo_cups',
  'pretend_scene',
  'sequence',
  'song_player',
  'story',
  'tap_reveal',
  'trace',
  'voice_answer',
] as const;
export type Level1Component = (typeof LEVEL1_COMPONENTS)[number];

export const activitySchema = z.object({
  id: z.string(),
  journeyDay: z.number().int().min(1).max(360),
  order: z.number().int().min(1),
  type: z.enum(['solo', 'parent', 'revision']),
  minutes: z.number().int().min(1),
  topic: z.string(),
  component: z.enum(LEVEL1_COMPONENTS),
  title: z.string(),
  what: z.string(),
  steps: z.array(z.string()).min(1),
  voice: z.string(),
  wrongHint: z.string().optional(),
  prize: z.string(),
  whyItHelps: z.string(),
  /** Every phrase in quotes in the card, in reading order (what the Buddy says besides `voice`). */
  quotes: z.array(z.string()),
  /** Revision cards only: the activity they replay. */
  replayOf: z
    .object({ journeyDay: z.number().int(), title: z.string(), activityId: z.string() })
    .optional(),
  /** Structured values for the screen, read from the text. Keys depend on the component. */
  params: z.record(z.string(), z.unknown()),
});
export type Level1Activity = z.infer<typeof activitySchema>;

export const daySchema = z.object({
  id: z.string(),
  journeyDay: z.number().int().min(1).max(360),
  month: z.number().int().min(1).max(12),
  dayInMonth: z.number().int().min(1).max(30),
  title: z.string(),
  /** The letter of the day, when the day is about one letter ("letter A" gives "A"). */
  letter: z.string().optional(),
  kind: z.enum(['lesson', 'review']),
  minutes: z.number().int(),
  activities: z.array(activitySchema).min(6),
  dayComplete: z.string(),
  /** Set on day 30: the toy won that month. */
  monthToy: z.string().optional(),
});
export type Level1Day = z.infer<typeof daySchema>;

export const monthSchema = z.object({
  month: z.number().int().min(1).max(12),
  theme: z.string(),
  firstDay: z.number().int(),
  lastDay: z.number().int(),
  learns: z.record(z.string(), z.string()),
  toy: z.string(),
});
export type Level1Month = z.infer<typeof monthSchema>;
