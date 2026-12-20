/**
 * Every sentence the app can say, for recording (tools/voice). Not used by the running app.
 * It mirrors what each activity passes to `say`; spokenLines.test.tsx plays the activities and
 * fails if one says something that is not listed here.
 */
import { getLevel, getStory, type LevelNumber, type Topic } from '@tinytrails/content';
import { soundPrompt } from '@/components/activities/audio_choice';
import { SHAPE_ITEMS } from '@/components/activities/kit/fallback';
import { itemsOf } from '@/components/activities/kit/items';
import { NUMBER_WORDS, numberWord } from '@/components/activities/kit/numbers';
import { padNamesFor } from '@/components/activities/kit/Pads';
import { num, str, strList } from '@/components/activities/kit/params';
import { clipKey, sentencesOf, withoutName } from '@/features/audio/lines';
import { resolveLine } from '@/features/player/lines';

/** Stands in for the child's name, which is never recorded. */
export const NAME = 'Zzname';

const COLOURS = ['red', 'blue', 'yellow', 'green', 'purple', 'pink'];
const FALLBACK_LABELS = ['circle', 'star', 'heart', 'ball', 'sun', 'apple'];
const LOOK_AWAY = 'Look away from the screen. Your grown-up has a job for you.';

const APP_LINES = [
  'Hello! Let us go on an adventure.',
  `Hello ${NAME}! I'm so happy to play with you. Let's go on an adventure!`,
  LOOK_AWAY,
  ...COLOURS,
  ...NUMBER_WORDS,
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
];

function topicLines(topic: Topic, level: LevelNumber): string[] {
  const defaults = getLevel(level).voiceDefaults;
  const line = (text: string, vars?: Record<string, string>) =>
    resolveLine(text, { childName: NAME, defaults, vars });
  const { voice, params } = topic;
  const labels = itemsOf(topic).map((i) => i.label);
  const prompt = (fallback: string, vars?: Record<string, string>) =>
    line(voice.prompt ?? fallback, vars);
  const out = [line(voice.intro), line(topic.revisionFirst.voice)];
  const object = str(params, 'object', 'things');
  const targets = () => {
    const listed = strList(params, 'targets').length
      ? strList(params, 'targets')
      : strList(params, 'sounds');
    return listed.length ? listed : labels;
  };

  switch (topic.component) {
    case 'choice':
      for (const t of targets())
        out.push(line(voice.prompt ?? voice.intro, { target: t, item: t }));
      break;
    case 'audio_choice':
      for (const t of targets()) out.push(soundPrompt(line(voice.prompt ?? 'Listen!'), t));
      break;
    case 'tap_reveal':
      for (const l of labels) out.push(line(voice.perItem?.[l] ?? `This is ${l}.`, { item: l }));
      break;
    case 'quiz':
      for (const l of labels) out.push(`Where is ${l}?`, `This is ${l}.`);
      break;
    case 'voice_answer':
      for (const l of labels) {
        out.push(line(voice.prompt ?? 'What is this?', { item: l }));
        out.push(line(voice.model ?? 'This is {item}. Can you say {item}?', { item: l }));
      }
      break;
    case 'count_tap':
      out.push(`Let's count the ${object}.`);
      for (let n = 1; n <= Math.max(1, num(params, 'maxCount', 3)); n += 1)
        out.push(`${numberWord(n)} ${object}!`);
      break;
    case 'flash_count':
      out.push('Look!', prompt('How many did you see?'));
      for (let n = 1; n <= Math.max(1, num(params, 'maxCount', 3)); n += 1)
        out.push(`${numberWord(n)}!`);
      break;
    case 'bubble_pop':
      for (const colour of COLOURS) out.push(prompt('Pop the bubbles!', { colour }));
      break;
    case 'instrument':
      for (const n of padNamesFor(topic))
        out.push(prompt('Play the {instrument}!', { instrument: n }));
      break;
    case 'instrument_beats':
      for (const l of labels) out.push(`Tap the drum for every beat in: ${l}.`);
      break;
    case 'instrument_pattern':
      out.push(prompt('Listen, then play it back!'));
      break;
    case 'drag_match':
    case 'drag_build':
      out.push(prompt('Where does this one go?'), ...labels);
      break;
    case 'drag_sort':
      out.push(prompt('Where does this one go?'));
      break;
    case 'jigsaw':
      out.push(prompt('Put the pieces back!'));
      break;
    case 'memory_pairs':
      out.push(prompt('Find two the same!'));
      break;
    case 'free_draw':
    case 'paint':
      out.push(prompt('Tap a colour, then draw!'));
      break;
    case 'fine_motor_game':
      out.push(prompt('Use your fingers!'), `Now try it for real: ${topic.topic}.`);
      break;
    case 'move_timer':
    case 'song_player':
      out.push(line(voice.prompt ?? voice.intro));
      break;
    case 'peekaboo_cups':
      out.push(prompt('Where is it?'), 'Peekaboo!');
      break;
    case 'pretend_scene':
      for (const l of [...labels, ...SHAPE_ITEMS.map((i) => i.label)]) out.push(`Oh, ${l}!`);
      break;
    case 'sequence':
    case 'pattern':
    case 'cause_effect':
      out.push(prompt('What comes next?'));
      break;
    case 'trace':
      out.push(prompt('Follow the dots!'));
      break;
    case 'parent_card':
      out.push(voice.prompt ?? '');
      break;
    case 'story': {
      const pages = getStory(level, str(params, 'storyId'));
      if (pages) out.push(...pages.map((p) => line(p)));
      else {
        const title = topic.topic.replace(/^Story: /, '');
        for (let n = 2; n <= num(params, 'panels', 3); n += 1) out.push(`${title}. Page ${n}.`);
      }
      break;
    }
    case 'brain_game': {
      // The mini games share a component, so list what any of them may say.
      out.push(
        'Which one is different?',
        'Look at the pictures. Remember them!',
        "What's missing?",
        'Help the explorer get to the star!',
        prompt('Where does this one go?'),
        prompt('Put the pieces back!'),
        prompt('Find two the same!'),
        prompt('What comes next?'),
        ...labels,
      );
      const mini = str(params, 'miniGame').toLowerCase();
      if (mini.includes('differen'))
        out.push(`Find ${Number(mini.match(/\d+/)?.[0] ?? 2)} that are different.`);
      if (mini.includes('riddle'))
        for (const l of [...labels, ...FALLBACK_LABELS])
          out.push(`I'm thinking of the ${l}. Can you find it?`);
      break;
    }
    default:
      break;
  }
  return out;
}

/** Unique sentences, and how many cannot be recorded because the name is part of them. */
export function spokenSentences(): { sentences: string[]; withName: number } {
  const lines = [...APP_LINES];
  for (const level of [1, 2] as const) {
    const data = getLevel(level);
    const line = (text: string) =>
      resolveLine(text, { childName: NAME, defaults: data.voiceDefaults });
    for (const options of Object.values(data.voiceDefaults))
      lines.push(...options.map((o) => line(o)));
    for (const day of data.days) {
      lines.push(line(day.intro.voice), line(day.outro.voice));
      for (const topic of day.topics) lines.push(...topicLines(topic, level));
    }
  }
  const unique = new Map<string, string>();
  const named = new Set<string>();
  for (const text of lines) {
    for (const sentence of sentencesOf(withoutName(text, NAME))) {
      if (sentence.includes(NAME)) named.add(sentence);
      else if (!unique.has(clipKey(sentence))) unique.set(clipKey(sentence), sentence);
    }
  }
  return { sentences: [...unique.values()], withName: named.size };
}
