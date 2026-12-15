import { z } from 'zod';

/** The 32 component ids declared by the curriculum spec (BUILD_SPEC.md). */
export const COMPONENT_IDS = [
  'audio_choice',
  'brain_game',
  'bubble_pop',
  'cause_effect',
  'choice',
  'count_tap',
  'drag_build',
  'drag_match',
  'drag_sort',
  'fine_motor_game',
  'flash_count',
  'free_draw',
  'instrument',
  'instrument_beats',
  'instrument_pattern',
  'jigsaw',
  'memory_pairs',
  'move_timer',
  'name_builder',
  'paint',
  'parent_card',
  'pattern',
  'peekaboo_cups',
  'pretend_scene',
  'quick_recall',
  'quiz',
  'sequence',
  'song_player',
  'story',
  'tap_reveal',
  'trace',
  'voice_answer',
] as const;

export const componentIdSchema = z.enum(COMPONENT_IDS);
export type ComponentId = z.infer<typeof componentIdSchema>;

const imageKey = z
  .string()
  .regex(/^img\/[a-z0-9_]+\.jpg$/, 'image key must look like img/<slug>.jpg');
const voiceKey = z
  .string()
  .regex(/^voice\/[a-z0-9_]+\.mp3$/, 'voice key must look like voice/<slug>.mp3');
const soundKey = z
  .string()
  .regex(/^sfx\/[a-z0-9_]+\.mp3$/, 'sound key must look like sfx/<slug>.mp3');

export const contentItemSchema = z
  .object({
    label: z.string().min(1),
    image: imageKey,
    voice: voiceKey,
    sound: soundKey.optional(),
  })
  .strict();
export type ContentItem = z.infer<typeof contentItemSchema>;

export const parentCardSchema = z
  .object({
    title: z.string().min(1),
    do: z.array(z.string().min(1)).min(1),
    why: z.string().min(1),
    offScreen: z.boolean(),
    photoForGallery: z.boolean(),
  })
  .strict();
export type ParentCard = z.infer<typeof parentCardSchema>;

/** Warm-up on days 1 and 2 (no earlier topic exists). */
const warmupRevisionSchema = z
  .object({
    type: z.literal('warmup'),
    component: z.literal('song_player'),
    durationSec: z.number().int().positive(),
    prompt: z.string(),
    voice: z.string(),
  })
  .strict();

/** Revision of a topic from 2 or 3 days earlier. Always succeeds; it is not a test. */
const quickRecallRevisionSchema = z
  .object({
    type: z.literal('quick_recall'),
    component: z.literal('quick_recall'),
    durationSec: z.number().int().positive(),
    fromDay: z.number().int().positive(),
    fromTopicId: z.string(),
    fromSkillArea: z.string(),
    fromTopic: z.string(),
    prompt: z.string(),
    voice: z.string(),
    items: z.array(contentItemSchema.omit({ sound: true }).strict()).max(2),
    mode: z.enum(['solo', 'with_parent']),
  })
  .strict();

export const revisionSchema = z.discriminatedUnion('type', [
  warmupRevisionSchema,
  quickRecallRevisionSchema,
]);
export type Revision = z.infer<typeof revisionSchema>;

export const topicVoiceSchema = z
  .object({
    intro: z.string(),
    prompt: z.string().optional(),
    perItem: z.record(z.string(), z.string()).optional(),
    /** Model sentence(s) a parent or the app says, used by voice_answer. */
    model: z.string().optional(),
    /** "@praise" etc. point into voiceDefaults; other values are literal lines. */
    praise: z.string(),
    retry: z.string(),
    outro: z.string(),
  })
  .strict();

export const topicSchema = z
  .object({
    id: z.string().regex(/^a[23]-d\d{3}-t\d$/),
    order: z.number().int().min(1),
    revisionFirst: revisionSchema,
    skillArea: z.string(),
    skillAreaId: z.string(),
    topic: z.string(),
    learningGoal: z.string(),
    examples: z.array(z.string()),
    activity: z.string(),
    component: componentIdSchema,
    mode: z.enum(['solo', 'with_parent']),
    offScreen: z.boolean(),
    durationSec: z.number().int().positive(),
    howItWorks: z.string(),
    steps: z.array(z.string()),
    voice: topicVoiceSchema,
    /** Component-specific settings. Shape depends on `component`; narrowed per component later. */
    params: z.record(z.string(), z.unknown()),
    parentCard: parentCardSchema.optional(),
    content: z.array(contentItemSchema),
    done: z.string(),
    minutes: z.number().positive(),
  })
  .strict();
export type Topic = z.infer<typeof topicSchema>;

export const difficultySchema = z
  .object({
    options: z.number().int(),
    rounds: z.number().int(),
    countMax: z.number().int(),
    memoryPairs: z.number().int(),
    puzzlePieces: z.number().int(),
    cups: z.number().int(),
    cupsSwap: z.boolean(),
    sequenceCards: z.number().int(),
    paletteColours: z.number().int(),
    moveSeconds: z.number().int(),
    voiceSpeed: z.string(),
    readingRequired: z.boolean(),
  })
  .strict();
export type Difficulty = z.infer<typeof difficultySchema>;

export const daySchema = z
  .object({
    day: z.number().int().min(1).max(365),
    id: z.string().regex(/^a[23]-d\d{3}$/),
    week: z.number().int().min(1),
    dayOfWeek: z.number().int().min(1).max(7),
    month: z.number().int().min(1).max(12),
    theme: z.string(),
    type: z.enum(['lesson', 'story_and_review']),
    title: z.string(),
    unlock: z.object({ rule: z.literal('weekly'), opensOnDay: z.number().int().min(1) }).strict(),
    minutes: z.number().positive(),
    difficulty: difficultySchema,
    intro: z.object({ voice: z.string() }).strict(),
    topics: z.array(topicSchema).min(1),
    outro: z.object({ voice: z.string(), stars: z.number().int().min(1) }).strict(),
    parentSummary: z.string(),
  })
  .strict();
export type Day = z.infer<typeof daySchema>;

export const levelInfoSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2)]),
    name: z.string(),
    ages: z.string(),
    topicsPerDay: z.number().int().positive(),
    minutesPerDay: z.number().positive(),
  })
  .strict();

export const levelSpecSchema = z
  .object({
    schemaVersion: z.union([z.string(), z.number()]),
    levelInfo: levelInfoSchema,
    components: z.record(z.string(), z.string()),
    voiceDefaults: z.record(z.string(), z.array(z.string())),
    placeholders: z.record(z.string(), z.string()),
    days: z.array(daySchema).min(1),
  })
  .strict();
export type LevelSpec = z.infer<typeof levelSpecSchema>;

export type LevelNumber = 1 | 2;
