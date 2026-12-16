import type { ComponentId, Topic } from '@tinytrails/content';

/**
 * What the child does on screen, for the grown-up. These describe the app's own controls, so they
 * live here; the topic, goal, words and timing all come from the curriculum. The curriculum's
 * `howItWorks` is not shown because it describes some things the screens do not do yet.
 */
export const ON_SCREEN: Record<ComponentId, string> = {
  audio_choice: 'Listen to the sound, then tap the picture that goes with it.',
  brain_game: 'Play a short thinking game. Read the words on screen together.',
  bubble_pop: 'Tap the floating bubbles of the colour the voice names.',
  cause_effect: 'Look at the row of pictures, then tap the one that comes next.',
  choice: 'Listen to the question, then tap the right picture.',
  count_tap: 'Tap each picture once and count out loud with the voice.',
  drag_build: 'Tap a picture, then tap the outline where it belongs.',
  drag_match: 'Tap a picture, then tap the outline where it belongs.',
  drag_sort: 'Tap a basket for each picture and talk about why you chose it.',
  fine_motor_game: 'Tap the glowing dots in order, then try the real movement together.',
  flash_count: 'Look quickly, then tap how many you saw.',
  free_draw: 'Pick a colour and draw with one finger. Every drawing is welcome.',
  instrument: 'Tap the instruments, then play the one the voice asks for.',
  instrument_beats: 'Say the word together and tap the drum once for each beat.',
  instrument_pattern: 'Watch and listen to the pattern, then tap it back.',
  jigsaw: 'Tap a puzzle piece, then tap its place in the picture.',
  memory_pairs: 'Look at the cards before they turn over, then find two the same.',
  move_timer: 'Press start and do the movement together until the ring is full.',
  name_builder: 'Tap the letters in order to build your child’s name.',
  paint: 'Pick a colour and paint with one finger. Every painting is welcome.',
  parent_card: 'Put the phone down and do this one together.',
  pattern: 'Look at the row of pictures, then tap the one that comes next.',
  peekaboo_cups: 'Watch where it hides, then tap the right cup.',
  pretend_scene: 'Tap the things on screen and play along in your own voice.',
  quick_recall: 'Look at the pictures from an earlier day and say their names.',
  quiz: 'Answer one picture question for each word from this week.',
  sequence: 'Look at the steps, then tap the one that comes next.',
  song_player: 'Sing together and tap the big button to clap.',
  story: 'Turn the pages and listen. Talk about the question at the end.',
  tap_reveal: 'Tap each picture to hear its name, then say it together.',
  trace: 'Put a finger on the yellow dot and follow the dots to the end.',
  voice_answer: 'Ask your child to say what they see, then tap “I said it!”.',
};

/** "Vocabulary and speaking: Naming body parts" -> "Vocabulary and speaking". */
export const goalOf = (topic: Topic): string => topic.learningGoal.split(':')[0] ?? '';
