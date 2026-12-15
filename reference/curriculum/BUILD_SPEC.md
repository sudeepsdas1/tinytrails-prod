# Tiny Trails curriculum: build spec for ages 2 and 3

This package holds every day of Level 1 (age 2, 365 days) and Level 2 (age 3, 365 days) in a form the app can load directly.

## What's in the package

| Path | What it is |
| --- | --- |
| `spec/age2_level1.json` | Age 2: 365 days × 4 topics. Load this into the app. |
| `spec/age3_level2.json` | Age 3: 365 days × 5 topics. |
| `spec/assets_manifest.csv` | Every picture, voice line and sound the content refers to, with how often it is used and the first day it is needed. Use it as the production list. |
| `readable/age2/month-01.md` … `month-12.md` | The same content, day by day, for people to read and review. |
| `readable/age3/…` | Same for age 3. |
| `generator/` | The scripts that produced everything. Edit the data files and re-run to regenerate. |

## How a day runs in the app

1. **Unlock.** Chapters open a week at a time (`unlock.opensOnDay`): on day 1, days 1–7 open; on day 8, days 8–14 open, and so on.
2. **Intro.** Play `intro.voice` (replace `{childName}`).
3. **For each topic, in `order`:**
   1. Run `revisionFirst` (about 60 s). On days 1–2 it is a hello-song warm-up. From day 3 it is a `quick_recall` of one topic from 2 or 3 days earlier (`fromTopicId` points to it). Show its `items`, play its `voice`, and show its `prompt` on the parent strip. It always succeeds; it is a memory boost, not a test.
   2. Run the activity: open the `component` with its `params`, play `voice.intro`, then follow `steps`. Use `content` for the pictures and audio.
   3. If the topic has a `parentCard`, show it to the grown-up (title, numbered `do` steps, `why`). If `offScreen` is true, tell the child to look away from the screen and show a timer and a "We did it" button.
   4. Finish when the `done` rule is met, then play a line from `@next`.
4. **Outro.** Play `outro.voice`, award `outro.stars`, update the streak, and write `parentSummary` to the parent's daily report.

Each topic is about 4 minutes (1 minute of revision and 3 of activity). That is about 16 minutes a day at age 2 and 20 at age 3.

## The JSON, field by field

```
{ schemaVersion, levelInfo{level,name,ages,topicsPerDay,minutesPerDay},
  components{ id: behaviour },               // the screens the app must implement
  voiceDefaults{ "@praise":[…], "@retry":[…], "@next":[…] },
  placeholders{ "{childName}":…, "{target}":…, … },
  days:[ {
    day, id ("a2-d001"), week, dayOfWeek (1-7; 7 = story and review day), month (1-12), theme,
    type ("lesson" | "story_and_review"), title, unlock{rule, opensOnDay}, minutes,
    difficulty{ options, rounds, countMax, memoryPairs, puzzlePieces, cups, cupsSwap,
                sequenceCards, paletteColours, moveSeconds, voiceSpeed, readingRequired },
    intro{voice},
    topics:[ {
      id ("a2-d001-t1"), order,
      revisionFirst{ type ("warmup"|"quick_recall"), component, durationSec, fromDay, fromTopicId,
                     fromSkillArea, fromTopic, prompt, voice, items[], mode },
      skillArea, skillAreaId, topic, learningGoal, examples[],
      activity, component, mode ("solo"|"with_parent"), offScreen, durationSec (180),
      howItWorks, steps[], voice{intro, prompt, praise:"@praise", retry:"@retry", outro:"@next"},
      params{…component settings…},
      parentCard?{ title, do[], why, offScreen, photoForGallery },
      content[ {label, image, voice, sound?} ],
      done, minutes } ],
    outro{voice, stars}, parentSummary } ] }
```

- `difficulty` is set per age and month, and the component reads only the values it needs. For example, a `choice` screen uses `options` and `rounds`, and `peekaboo_cups` uses `cups` and `cupsSwap`.
- `voice` strings that start with `@` refer to `voiceDefaults`: pick one line at random.
- Asset paths (`img/…jpg`, `voice/…mp3`, `sfx/…mp3`) are keys, not files that exist yet. `assets_manifest.csv` lists them all for production. Until they exist, the app can fall back to emoji and text-to-speech.

## Components the app needs

| Component | Behaviour |
| --- | --- |
| `tap_reveal` | Shows one item at a time (photo, letter or scene). Tapping plays its voice line and a small animation. Next arrow after the line finishes. Done when every item has been seen. |
| `voice_answer` | Shows a picture and asks a question. Listens with the microphone (speech recognition optional) and praises any attempt; if no voice is heard in 6 s, plays the answer and asks the child to say it. Done after all items. |
| `choice` | One prompt, 2 to 4 big picture options. Right answer: cheer + confetti. Wrong: gentle "try again", item shakes, no penalty. Done after all rounds. |
| `audio_choice` | Plays a sound (replay button always visible), the child taps the picture that made it. Same feedback rules as choice. |
| `drag_sort` | Items appear one by one; the child drags (or taps then taps a basket) into 2 labelled groups. Wrong group: item bounces back with a hint. |
| `drag_match` | The child drags each item onto its matching target (shadow, twin letter, number, hole). Snaps on correct match. |
| `drag_build` | The child drags shapes onto an outline to build a picture. Each piece snaps into place. |
| `count_tap` | Objects scattered on screen. Each tap highlights one object and the voice says the next number. At the end the voice repeats the total ("Three ducks!"). |
| `flash_count` | Shows a small group (1 to 3) for 2 seconds, then hides it; the child taps how many they saw. Builds seeing small amounts at a glance (subitising). |
| `bubble_pop` | Bubbles float up in several colours. Popping the named colour fills a progress meter; other colours bounce with the colour name spoken. |
| `memory_pairs` | Cards shown face up for 2 s, then flipped. The child flips 2 at a time to find pairs. |
| `brain_game` | Picks a short mini game for the topic (odd one out, what's missing, spot the difference, maze, arrow path). Gets slightly harder after each win. |
| `peekaboo_cups` | An item hides under one of 2 or 3 cups (age 3 later in the year: cups swap). The child taps the cup to find it. |
| `jigsaw` | Picture split into N pieces; drag pieces into the frame. |
| `sequence` | Shows 2 to 4 picture cards out of order (or a first step and choices). The child puts them in order or picks what comes next. |
| `cause_effect` | The child taps an object and sees what happens (light on, ball rolls), then predicts the next step. |
| `pattern` | A pattern train with a gap. The child picks what comes next. |
| `paint` | A picture with tappable regions and a 3 to 6 colour palette. First a guided instruction, then free painting. Done button after 3 regions. |
| `free_draw` | Blank canvas with finger drawing, guided by voice step by step. Saves to the child's gallery. |
| `trace` | Dotted path with a start and end icon. Finger tracing; complete at 80 % coverage, then the icon travels the path. |
| `instrument` | 2 to 4 instrument pads. Free play, then 3 "play the X" requests. |
| `instrument_pattern` | The app plays a short pattern on 2 instruments; the child repeats it. |
| `instrument_beats` | The voice says a word; the child taps the drum once per beat (syllable). |
| `move_timer` | Big animated move card + countdown ring + beat. Voice gives the move and a chant. Parent and child do it together; "We did it" button. |
| `fine_motor_game` | On-screen finger practice (pinch, drag, stack, swipe) for the same hand skill, followed by a short parent prompt to try it with real objects. |
| `story` | Narrated picture story (3 to 5 panels) with the child's name inserted. Ends with 1 question (choice). Solo stories may include a choice point. |
| `name_builder` | Letters of the child's name scrambled; the child drags them into order. |
| `pretend_scene` | A simple scene (shop, party, clinic). The child taps props; the voice plays the other character. |
| `quiz` | Weekly review: 4 to 6 quick picture questions drawn from the week's topics. Missed items are queued for next week. |
| `song_player` | Plays a song or chant with on-screen actions and a clap button. Parent and child sing and move together. |
| `parent_card` | A card for the grown-up: what to do (numbered steps), why it matters (tip), a timer, an optional photo for the child's gallery, and a "We did it" button. Off-screen cards say so and let the child look away from the screen. |
| `quick_recall` | Revision before each topic (about 1 minute): shows 1 or 2 items from the earlier topic with a single prompt, solo tap or a parent question. Always successful; it is a memory boost, not a test. |
## Rules that apply everywhere

- **No fail states.** Wrong answers get a gentle retry and a hint, never a lost life or a red cross.
- **Voice first.** Every instruction is spoken. No reading is needed at either age.
- **One task per screen**, with big targets (at least 88 × 88 dp at age 2). Age 2 can tap-to-place instead of dragging (`tapToPlace`).
- **Parent cards** stay on screen until the grown-up taps "We did it" or "Later". "Later" still counts toward the streak, so families aren't punished for doing things off screen.
- **Missed quiz items** on story-and-review days go back into the next week's revision pool.
- **Week structure:** days 1–6 are lessons and day 7 is the story-and-review day (story, words quiz, maths review, letters review at age 3, and an off-screen weekend challenge).

## Regenerating after edits

The generator is in `generator/`:
- **Skills by month, activities and themes:** edit `data_age2.py` / `data_age3.py`.
- **Which activities suit which topics:** edit `fits.py`.
- **Experiment steps:** edit `experiments.py`.

Then run:

```
python3 gen.py        # builds the day plan (same random seed, so the plan is stable)
python3 detail.py     # builds spec/*.json, readable/*.md and the asset manifest
```

## Known gaps to review before launch

- `learningGoal` is the skill area plus the topic name. A curriculum specialist should write a one-line, child-observable goal for each of the roughly 300 distinct topics.
- The voice lines are short defaults. They are a starting point for a scriptwriter.
- Some "How it works" texts were generated from templates and read stiffly. Skim each month before recording audio.
- Story titles are listed, but their text still needs writing (3 panels at age 2, 5 at age 3).
