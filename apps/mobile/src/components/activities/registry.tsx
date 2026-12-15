import type { ComponentId } from '@tinytrails/content';
import { createElement, type ComponentType, type ReactElement } from 'react';
import { StubActivity } from './StubActivity';
import { AudioChoice } from './audio_choice';
import { BrainGame } from './brain_game';
import { BubblePop } from './bubble_pop';
import { CauseEffect } from './cause_effect';
import { Choice } from './choice';
import { CountTap } from './count_tap';
import { DragBuild } from './drag_build';
import { DragMatch } from './drag_match';
import { DragSort } from './drag_sort';
import { FineMotorGame } from './fine_motor_game';
import { FlashCount } from './flash_count';
import { FreeDraw } from './free_draw';
import { Instrument } from './instrument';
import { InstrumentBeats } from './instrument_beats';
import { InstrumentPattern } from './instrument_pattern';
import { Jigsaw } from './jigsaw';
import { MemoryPairs } from './memory_pairs';
import { MoveTimer } from './move_timer';
import { NameBuilder } from './name_builder';
import { Paint } from './paint';
import { ParentCardActivity } from './parent_card';
import { PatternNext } from './pattern';
import { PeekabooCups } from './peekaboo_cups';
import { PretendScene } from './pretend_scene';
import { QuickRecall } from './quick_recall';
import { Quiz } from './quiz';
import { Sequence } from './sequence';
import { SongPlayer } from './song_player';
import { Story } from './story';
import { TapReveal } from './tap_reveal';
import { Trace } from './trace';
import { VoiceAnswer } from './voice_answer';
import type { ActivityProps } from './types';

/** Built activity components. Any id missing here falls back to the stub. */
const BUILT: Partial<Record<ComponentId, ComponentType<ActivityProps>>> = {
  audio_choice: AudioChoice,
  brain_game: BrainGame,
  bubble_pop: BubblePop,
  cause_effect: CauseEffect,
  choice: Choice,
  count_tap: CountTap,
  drag_build: DragBuild,
  drag_match: DragMatch,
  drag_sort: DragSort,
  fine_motor_game: FineMotorGame,
  flash_count: FlashCount,
  free_draw: FreeDraw,
  instrument: Instrument,
  instrument_beats: InstrumentBeats,
  instrument_pattern: InstrumentPattern,
  jigsaw: Jigsaw,
  memory_pairs: MemoryPairs,
  move_timer: MoveTimer,
  name_builder: NameBuilder,
  paint: Paint,
  parent_card: ParentCardActivity,
  pattern: PatternNext,
  peekaboo_cups: PeekabooCups,
  pretend_scene: PretendScene,
  quick_recall: QuickRecall,
  quiz: Quiz,
  sequence: Sequence,
  song_player: SongPlayer,
  story: Story,
  tap_reveal: TapReveal,
  trace: Trace,
  voice_answer: VoiceAnswer,
};

export function activityFor(id: ComponentId): ComponentType<ActivityProps> {
  return BUILT[id] ?? StubActivity;
}

export const isBuilt = (id: ComponentId): boolean => id in BUILT;

/** Renders the built component for a topic, or the stub while it does not exist yet. */
export function ActivityHost(props: ActivityProps): ReactElement {
  return createElement(activityFor(props.topic.component), props);
}
