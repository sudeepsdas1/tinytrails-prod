"""Turns the day plan (data_age2.json / data_age3.json) into a build-ready spec:
   - spec/age2_level1.json, spec/age3_level2.json  (load straight into the app)
   - readable/age2/month-01.md ... (human-readable, same content)
   - spec/assets_manifest.csv (every picture, voice line and sound the content needs)
"""
import json, re, os, csv
from experiments import EXPERIMENTS
from collections import OrderedDict

def slug(s):
    return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')

# ---------- Component library: activity name -> component ----------
COMPONENT = {
 # solo, on screen
 'Tap and hear': 'tap_reveal', 'Look and listen': 'tap_reveal', 'Peekaboo cards': 'tap_reveal', 'Letter friends': 'tap_reveal',
 'Look closely': 'tap_reveal', 'Around the world': 'tap_reveal',
 'Talk back': 'voice_answer', 'Find and say': 'voice_answer',
 'Find it': 'choice', 'Who am I?': 'choice', 'Feeling match': 'choice', 'Face detective': 'choice', 'Shape hunt': 'choice',
 'How many?': 'choice', 'Rhyme match': 'choice', 'Rhyme pop': 'choice', 'Sound match': 'choice', 'Name sound tap': 'choice',
 'Safe or not safe?': 'choice', 'Who helps?': 'choice', 'Compare it': 'choice',
 'Sound guess': 'audio_choice', 'Sound safari': 'audio_choice', 'Listen and tap': 'audio_choice',
 'Colour basket': 'drag_sort', 'Explore and sort': 'drag_sort', 'Safe or unsafe?': 'drag_sort', 'Shape puzzle': 'drag_match',
 'Letter match': 'drag_match', 'Shadow match': 'drag_match', 'Number match': 'drag_match', 'Shape builder': 'drag_build',
 'Count and tap': 'count_tap', 'Colour pop': 'bubble_pop', 'Memory pairs': 'memory_pairs', 'Brain game': 'brain_game',
 'Peekaboo': 'peekaboo_cups', 'Puzzle time': 'jigsaw',
 'What comes next?': 'sequence', 'Steps in order': 'sequence', 'Story cards': 'sequence', 'Tap and see': 'cause_effect', 'Pattern train': 'pattern',
 'Magic paint': 'paint', 'Art studio': 'paint', 'Draw on screen': 'free_draw',
 'Finger trace': 'trace', 'Sand letter': 'trace', 'Magic trail': 'trace',
 'Little band': 'instrument', 'Pattern beats': 'instrument_pattern', 'Beat drum': 'instrument_beats',
 'Freeze game': 'move_timer', 'Tap and build': 'fine_motor_game', 'Finger gym': 'fine_motor_game',
 'Story choice': 'story', 'Feelings story': 'story', 'Story read-along': 'story', 'Name builder': 'name_builder',
 'Pretend party': 'pretend_scene', 'Pretend scene': 'pretend_scene', 'Quick quiz': 'quiz', 'Mix and match': 'quiz',
 # with parent, on screen
 'Move with me': 'move_timer', 'Copy the moves': 'move_timer', 'Copy cat': 'move_timer',
 'Sing and move': 'song_player', 'Number song': 'song_player', 'Rhyme along': 'song_player', 'Rhyme song': 'song_player',
 'Sing along': 'song_player', 'Alphabet song': 'song_player', 'Clap with me': 'song_player', 'Clap the beats': 'song_player',
 'Story time': 'story',
}
OFFSCREEN = {'Off-screen adventure', 'Window watch', 'Word walk', 'Talk walk', 'Nature hunt', 'Outdoor play', 'Real-world hunt',
             'Colour hunt', 'Letter hunt', 'Number hunt', 'Sound walk', 'Shape hunt (parent)'}

COMPONENT_DOCS = OrderedDict([
 ('tap_reveal', 'Shows one item at a time (photo, letter or scene). Tapping plays its voice line and a small animation. Next arrow after the line finishes. Done when every item has been seen.'),
 ('voice_answer', 'Shows a picture and asks a question. Listens with the microphone (speech recognition optional) and praises any attempt; if no voice is heard in 6 s, plays the answer and asks the child to say it. Done after all items.'),
 ('choice', 'One prompt, 2 to 4 big picture options. Right answer: cheer + confetti. Wrong: gentle "try again", item shakes, no penalty. Done after all rounds.'),
 ('audio_choice', 'Plays a sound (replay button always visible), the child taps the picture that made it. Same feedback rules as choice.'),
 ('drag_sort', 'Items appear one by one; the child drags (or taps then taps a basket) into 2 labelled groups. Wrong group: item bounces back with a hint.'),
 ('drag_match', 'The child drags each item onto its matching target (shadow, twin letter, number, hole). Snaps on correct match.'),
 ('drag_build', 'The child drags shapes onto an outline to build a picture. Each piece snaps into place.'),
 ('count_tap', 'Objects scattered on screen. Each tap highlights one object and the voice says the next number. At the end the voice repeats the total ("Three ducks!").'),
 ('flash_count', 'Shows a small group (1 to 3) for 2 seconds, then hides it; the child taps how many they saw. Builds seeing small amounts at a glance (subitising).'),
 ('bubble_pop', 'Bubbles float up in several colours. Popping the named colour fills a progress meter; other colours bounce with the colour name spoken.'),
 ('memory_pairs', 'Cards shown face up for 2 s, then flipped. The child flips 2 at a time to find pairs.'),
 ('brain_game', 'Picks a short mini game for the topic (odd one out, what\'s missing, spot the difference, maze, arrow path). Gets slightly harder after each win.'),
 ('peekaboo_cups', 'An item hides under one of 2 or 3 cups (age 3 later in the year: cups swap). The child taps the cup to find it.'),
 ('jigsaw', 'Picture split into N pieces; drag pieces into the frame.'),
 ('sequence', 'Shows 2 to 4 picture cards out of order (or a first step and choices). The child puts them in order or picks what comes next.'),
 ('cause_effect', 'The child taps an object and sees what happens (light on, ball rolls), then predicts the next step.'),
 ('pattern', 'A pattern train with a gap. The child picks what comes next.'),
 ('paint', 'A picture with tappable regions and a 3 to 6 colour palette. First a guided instruction, then free painting. Done button after 3 regions.'),
 ('free_draw', 'Blank canvas with finger drawing, guided by voice step by step. Saves to the child\'s gallery.'),
 ('trace', 'Dotted path with a start and end icon. Finger tracing; complete at 80 % coverage, then the icon travels the path.'),
 ('instrument', '2 to 4 instrument pads. Free play, then 3 "play the X" requests.'),
 ('instrument_pattern', 'The app plays a short pattern on 2 instruments; the child repeats it.'),
 ('instrument_beats', 'The voice says a word; the child taps the drum once per beat (syllable).'),
 ('move_timer', 'Big animated move card + countdown ring + beat. Voice gives the move and a chant. Parent and child do it together; "We did it" button.'),
 ('fine_motor_game', 'On-screen finger practice (pinch, drag, stack, swipe) for the same hand skill, followed by a short parent prompt to try it with real objects.'),
 ('story', 'Narrated picture story (3 to 5 panels) with the child\'s name inserted. Ends with 1 question (choice). Solo stories may include a choice point.'),
 ('name_builder', 'Letters of the child\'s name scrambled; the child drags them into order.'),
 ('pretend_scene', 'A simple scene (shop, party, clinic). The child taps props; the voice plays the other character.'),
 ('quiz', 'Weekly review: 4 to 6 quick picture questions drawn from the week\'s topics. Missed items are queued for next week.'),
 ('song_player', 'Plays a song or chant with on-screen actions and a clap button. Parent and child sing and move together.'),
 ('parent_card', 'A card for the grown-up: what to do (numbered steps), why it matters (tip), a timer, an optional photo for the child\'s gallery, and a "We did it" button. Off-screen cards say so and let the child look away from the screen.'),
 ('quick_recall', 'Revision before each topic (about 1 minute): shows 1 or 2 items from the earlier topic with a single prompt, solo tap or a parent question. Always successful; it is a memory boost, not a test.'),
])

# ---------- Difficulty by age and month ----------
def difficulty(age, month):
    if age == 2:
        return dict(options=2 if month <= 3 else (3 if month >= 9 else 2 + (month % 2)), rounds=3,
                    countMax=[2, 3, 3, 3, 4, 5, 3, 5, 3, 5, 5, 5][month - 1], memoryPairs=2 if month < 12 else 3,
                    puzzlePieces=2 if month <= 6 else (3 if month <= 9 else 4), cups=2 if month < 7 else 3, cupsSwap=False,
                    sequenceCards=2, paletteColours=3 if month <= 6 else 4, moveSeconds=30, voiceSpeed='gentle', readingRequired=False)
    return dict(options=3 if month <= 6 else 4, rounds=4, countMax=[5, 5, 5, 10, 5, 7, 7, 10, 10, 10, 5, 10][month - 1],
                memoryPairs=4 if month <= 6 else (5 if month <= 11 else 6), puzzlePieces=[6, 6, 6, 6, 9, 9, 9, 12, 12, 12, 12, 12][month - 1],
                cups=3, cupsSwap=month >= 7, sequenceCards=3 if month <= 8 else 4, paletteColours=5 if month <= 6 else 6,
                moveSeconds=60, voiceSpeed='normal', readingRequired=False)

PRAISE = ['Yay!', 'Well done, {childName}!', 'You did it!', 'Wonderful!', 'Super star!', 'High five!', 'Brilliant!', 'Great try!']
RETRY = ['Oops! Let\'s try again.', 'Nearly! Look again.', 'Hmm, try another one.']

def items_of(ex):
    return [x.strip() for x in re.split(r'[;,]', ex or '') if x.strip()]

def asset_list(items, comp):
    out = []
    for it in items:
        k = slug(it)
        out.append({'label': it, 'image': f'img/{k}.jpg', 'voice': f'voice/{k}.mp3'})
        if comp in ('audio_choice',):
            out[-1]['sound'] = f'sfx/{k}.mp3'
    return out

def how_steps(r):
    if r['act'] == 'Little experiment' and r['topic'] in EXPERIMENTS:
        return ['Ask: "What do you think will happen?" before you start.'] + EXPERIMENTS[r['topic']]
    h = r['how']
    if h.startswith(r['topic'] + ': '):
        h = h[len(r['topic']) + 2:]
    h = h[0].upper() + h[1:]
    return [x.strip() for x in re.split(r'(?<=[.!?])\s+', h) if x.strip()]

def build_activity(r, age, diff, child='{childName}'):
    act, mode, topic = r['act'], r['mode'], r['topic']
    items = items_of(r['examples'])
    comp = COMPONENT.get(act, 'parent_card')
    off = act in OFFSCREEN or r['how'].startswith('Off screen')
    if mode == 'With parent' and comp not in ('move_timer', 'song_player', 'story'):
        comp = 'parent_card'
    tl = topic[0].lower() + topic[1:]
    first = items[0] if items else topic
    n_opt, rounds = diff['options'], diff['rounds']
    steps, voice, params = [], {}, {}
    voice['intro'] = {
        'tap_reveal': f'Let\'s look and listen! {topic}.',
        'voice_answer': f'Let\'s talk! I\'ll show you a picture. Tell me what you see.',
        'choice': f'Can you find it? Listen carefully.',
        'audio_choice': f'Listen! What made that sound?',
        'drag_sort': f'Let\'s sort! Put each one where it belongs.',
        'drag_match': f'Let\'s match! Drag each one to its partner.',
        'drag_build': f'Let\'s build a picture with shapes!',
        'count_tap': f'Let\'s count together! Tap each one.',
        'bubble_pop': f'Bubble time! Pop, pop, pop!',
        'memory_pairs': f'Look closely and remember!',
        'brain_game': f'Brain game time! Let\'s think.',
        'peekaboo_cups': f'Peekaboo! Watch where it hides.',
        'jigsaw': f'Puzzle time! Let\'s fix the picture.',
        'sequence': f'What comes next? Let\'s put it in order.',
        'cause_effect': f'Tap and see what happens!',
        'pattern': f'Pattern train! What comes next?',
        'paint': f'Painting time! Pick a colour.',
        'free_draw': f'Let\'s draw with your finger!',
        'trace': f'Put your finger on the start and follow the dots.',
        'instrument': f'Let\'s make music!',
        'instrument_pattern': f'Listen to my music, then play it back!',
        'instrument_beats': f'Tap the drum for every beat!',
        'move_timer': f'Time to move! Grown-ups too!',
        'fine_motor_game': f'Let\'s warm up our fingers!',
        'story': f'Story time! Snuggle up and listen.',
        'name_builder': f'Let\'s build your name, {child}!',
        'pretend_scene': f'Let\'s pretend!',
        'quiz': f'Review time! Let\'s see what we remember this week.',
        'song_player': f'Let\'s sing and move together!',
        'parent_card': f'Time to play with your grown-up!',
    }[comp]
    if comp == 'tap_reveal':
        steps = [f'Show item {i + 1}: {it} (big photo). Play its voice line on load and on every tap.' for i, it in enumerate(items[:4] or [topic])] + ['Show the next arrow after each line; finish after the last item.']
        voice['perItem'] = {it: f'This is {it}.' for it in items[:4]}
        params = {'items': len(items[:4]) or 1}
    elif comp == 'voice_answer':
        steps = [f'Show a picture of {first}.', f'Ask: "What is this?" (or a question about {tl}).', 'Listen up to 6 s. Any answer = praise. No answer = say the word and ask the child to repeat it.', f'Repeat for {min(3, max(1, len(items)))} pictures.']
        voice['prompt'] = 'What is this? Tell me!'; voice['model'] = 'This is {item}. Can you say {item}?'
        params = {'pictures': min(3, max(1, len(items))), 'listenSeconds': 6, 'speechRecognition': 'optional'}
    elif comp == 'choice':
        steps = [f'Round {i + 1}: show {n_opt} options from: {", ".join(items) or topic}. Prompt for one target.' for i in range(rounds)] + ['Right: cheer and confetti. Wrong: shake and hint, never lose.']
        voice['prompt'] = f'Where is {{target}}? Tap {{target}}!' if act not in ('How many?', 'Compare it', 'Safe or not safe?', 'Feeling match', 'Face detective', 'Rhyme match', 'Rhyme pop', 'Sound match', 'Name sound tap') else {
            'How many?': 'How many can you see? Tap the right group.', 'Compare it': 'Which one is the {target}? Tap it!',
            'Safe or not safe?': 'Is this safe? Tap thumbs up or thumbs down.', 'Feeling match': 'Which face is {target}?', 'Face detective': 'How does this person feel?',
            'Rhyme match': 'Do these sound the same at the end? Ring the bell if they rhyme!', 'Rhyme pop': 'Do they rhyme? Pop the balloon if they do!',
            'Sound match': 'Which picture starts with {target}?', 'Name sound tap': 'Who starts with {target}?'}[act]
        params = {'options': n_opt, 'rounds': rounds, 'targets': items[:rounds] or [topic]}
    elif comp == 'audio_choice':
        steps = [f'Round {i + 1}: play a sound from: {", ".join(items) or topic}; show {n_opt} picture options; replay button visible.' for i in range(rounds)]
        voice['prompt'] = 'Listen! Who makes this sound?'
        params = {'options': n_opt, 'rounds': rounds, 'sounds': items[:rounds]}
    elif comp in ('drag_sort', 'drag_match', 'drag_build'):
        steps = [f'Show the targets for "{topic}".', f'Present items one at a time: {", ".join(items) or topic}.', 'Child drags (or taps item, then target). Correct: snap + sound. Wrong: bounce back + spoken hint.', 'Finish when all items are placed.']
        voice['prompt'] = 'Where does this one go?'
        params = {'items': len(items) or 4, 'groups': 2 if comp == 'drag_sort' else None, 'tapToPlace': age == 2}
    elif comp == 'count_tap' and 'at a glance' in tl:
        comp = 'flash_count'
        steps = ['Flash a small group of 1, 2 or 3 objects for 2 seconds, then hide them.', 'Ask "How many did you see?" and show 3 answer cards (dots or numbers).', 'Show the group again with the answer. Do 4 rounds, never more than 3 objects.']
        voice['prompt'] = 'Quick! How many did you see?'
        params = {'maxCount': 3, 'rounds': 4, 'flashSeconds': 2}
    elif comp == 'count_tap':
        steps = [f'Scatter {diff["countMax"]} or fewer {first} on screen (vary amount each round).', 'Each tap highlights an object and says the next number.', 'After the last one: "{N} {items}!" and ask "How many?" (age 3: child taps the number).', 'Do 2 to 3 rounds.']
        voice['prompt'] = 'Let\'s count! One, two, three...'
        params = {'maxCount': diff['countMax'], 'rounds': 3 if age == 3 else 2, 'object': first}
    elif comp == 'bubble_pop':
        steps = ['Bubbles float up in 2 to 3 colours.', f'Voice names the target colour for "{topic}".', 'Pop target bubbles to fill the meter (age 2: 5 pops, age 3: 8).', 'Wrong colour: bubble bounces and its colour is spoken.']
        voice['prompt'] = 'Pop the {colour} bubbles!'
        params = {'goal': 5 if age == 2 else 8, 'colours': 2 if age == 2 else 3}
    elif comp == 'memory_pairs':
        steps = [f'Show {diff["memoryPairs"]} pairs face up for 2 s (pictures: {", ".join(items) or topic}).', 'Flip face down; child flips 2 at a time.', 'Match: cards stay up + praise. No match: flip back after 1 s.']
        voice['prompt'] = 'Find two the same!'
        params = {'pairs': diff['memoryPairs']}
    elif comp == 'brain_game':
        steps = [f'Pick the mini game that fits "{topic}" (memory, odd one out, what\'s missing, spot the difference, maze, arrow path, riddle).', 'Play 3 short rounds, slightly harder each time.', 'Hint button after 10 s without a move.']
        voice['prompt'] = f'{topic}! Let\'s think.'
        params = {'rounds': 3, 'miniGame': slug(topic)}
    elif comp == 'peekaboo_cups':
        steps = [f'Show {first}; it hides under one of {diff["cups"]} cups.', 'Cups swap once (if enabled).', 'Child taps a cup. Found: "Peekaboo!" Not found: lift, show empty, try again.', 'Repeat 2 to 3 times.']
        voice['prompt'] = 'Where is it hiding? Tap a cup!'
        params = {'cups': diff['cups'], 'swap': diff['cupsSwap'], 'rounds': 3}
    elif comp == 'jigsaw':
        steps = [f'Show a picture of {first}, then break it into {diff["puzzlePieces"]} pieces.', 'Child drags pieces into the frame; outlines help.', 'Picture comes alive when finished.']
        voice['prompt'] = 'Put the pieces back!'
        params = {'pieces': diff['puzzlePieces'], 'picture': first}
    elif comp in ('sequence', 'cause_effect', 'pattern'):
        steps = [f'Show {diff["sequenceCards"]} picture steps for "{topic}" ({", ".join(items) or "use topic pictures"}).', 'Child picks what comes next or drags cards into order.', 'Voice narrates the full order at the end: first, then, last.']
        voice['prompt'] = 'What comes next?'
        params = {'cards': diff['sequenceCards']}
    elif comp in ('paint', 'free_draw'):
        steps = [f'Show a picture for "{topic}" with tappable regions (or a blank canvas).', f'Guided first: "Paint the X {{colour}}" with a {diff["paletteColours"]}-colour palette.', 'Then free painting; "Finished!" button after 3 regions.', 'Save the picture to the child\'s gallery (parents can see it).']
        voice['prompt'] = 'Tap a colour, then tap the picture!'
        params = {'palette': diff['paletteColours'], 'saveToGallery': True}
    elif comp == 'trace':
        shape = 'circle' if 'circle' in tl else 'standing line' if 'standing' in tl else 'sleeping line' if 'sleeping' in tl else 'letter' if 'letter' in tl or act == 'Sand letter' else 'dotted path'
        steps = [f'Show a {shape} path with a start star and an end icon.', 'Child traces with one finger; ink follows the finger.', 'Complete at 80 % coverage; the icon travels the path; then 1 to 2 more paths.']
        voice['prompt'] = 'Finger on the star. Follow the dots!'
        params = {'shape': shape, 'paths': 2 if age == 2 else 3, 'coverage': 0.8}
    elif comp in ('instrument', 'instrument_pattern', 'instrument_beats'):
        steps = ['Show 2 to 4 instrument pads.', f'Free play 15 s, then 3 requests for "{topic}".', 'Each correct request: sparkle + praise.']
        voice['prompt'] = 'Play the {instrument}!' if comp == 'instrument' else 'Listen, then play it back!' if comp == 'instrument_pattern' else 'Tap the drum for every beat!'
        params = {'pads': 3 if age == 2 else 4, 'requests': 3}
    elif comp == 'move_timer':
        steps = [f'Show the move for "{topic}" with a bouncing animation.', f'Countdown ring of {diff["moveSeconds"]} s with a beat; the voice chants the move twice.', 'Parent and child move together; "We did it!" at the end.', 'Repeat with 2 more moves.']
        voice['prompt'] = f'{topic}! Ready, steady, go!'
        params = {'seconds': diff['moveSeconds'], 'moves': 3, 'parentJoins': True}
    elif comp == 'fine_motor_game':
        steps = [f'On-screen practice for "{topic}" (pinch, drag, stack or swipe).', 'Then show a parent prompt: try it with real objects for 1 minute.']
        voice['prompt'] = 'Use your fingers. Pinch and drag!'
        params = {'rounds': 3}
    elif comp == 'story':
        steps = ['Play a 3 to 5 panel narrated story (child\'s name inserted).', 'Tap to turn each page after the line is read.', 'End with one question (2 picture options).' + (' Parent asks one extra question.' if mode == 'With parent' else '')]
        voice['prompt'] = 'What happened in the story?'
        params = {'panels': 3 if age == 2 else 5, 'question': True, 'storyId': slug(topic.replace('Story: ', ''))}
    elif comp == 'name_builder':
        steps = ['Show the child\'s name letters scrambled.', 'Child drags letters into order; voice says each letter sound.', 'Voice reads the whole name with a cheer.']
        voice['prompt'] = 'Which letter comes first?'
        params = {}
    elif comp == 'pretend_scene':
        steps = [f'Show a pretend scene for "{topic}".', 'Child taps props; the voice character responds.', 'End after 6 interactions or 3 minutes.']
        voice['prompt'] = 'What shall we do next?'
        params = {}
    elif comp == 'quiz':
        steps = ['Pull 4 to 6 items from this week\'s topics (see "Examples").', 'Ask one quick picture question each.', 'Correct: cheer. Missed: show the answer and queue the item for next week\'s revisions.']
        voice['prompt'] = 'Do you remember this one?'
        params = {'questions': 4 if age == 2 else 6, 'source': 'this_week'}
    elif comp == 'song_player':
        steps = [f'Play the song or chant for "{topic}" with action pictures.', 'Show a big clap button; claps on the beat sparkle.', 'Parent and child sing together; repeat once.']
        voice['prompt'] = 'Sing with me! Clap, clap!'
        params = {'repeat': 2, 'parentJoins': True}
    else:  # parent_card
        steps = how_steps(r)
        voice['prompt'] = 'Get your grown-up! Let\'s play together.'
        params = {'timerSeconds': 180, 'photo': True, 'offScreen': off}
    voice['praise'] = '@praise'
    voice['retry'] = '@retry'
    voice['outro'] = '@next'
    a = OrderedDict()
    a['activity'] = act
    a['component'] = comp
    a['mode'] = 'with_parent' if mode == 'With parent' else 'solo'
    a['offScreen'] = bool(off)
    a['durationSec'] = 180
    a['howItWorks'] = (f"{topic}: " + ' '.join(EXPERIMENTS[topic])) if (act == 'Little experiment' and topic in EXPERIMENTS) else r['how']
    a['steps'] = steps
    a['voice'] = voice
    a['params'] = params
    if comp in ('parent_card', 'move_timer', 'song_player') or mode == 'With parent':
        a['parentCard'] = OrderedDict([('title', f'{act}: {topic}'), ('do', how_steps(r)),
                                       ('why', f'Builds {r["develops"].lower()}.'), ('offScreen', bool(off)), ('photoForGallery', bool(off) or comp == 'parent_card')])
    a['content'] = asset_list(items, comp)
    a['done'] = {'parent_card': 'Parent taps "We did it" (or "Later" to skip without losing the streak).',
                 'move_timer': 'Timer completes and "We did it" is tapped.', 'song_player': 'Song finishes.', 'story': 'Last page and question answered.',
                 'quiz': 'All questions shown.', 'paint': '"Finished!" tapped after 3 regions.', 'free_draw': '"Finished!" tapped.',
                 'trace': 'All paths traced.'}.get(comp, 'All rounds or items completed. There is no fail state.')
    return a

def objective(r):
    return f'{r["develops"]}: {r["topic"]}'

def build(age):
    rows = json.load(open(f'data_age{age}.json'))
    level = {2: {'level': 1, 'name': 'Little Explorer', 'ages': '2 to 3 years', 'topicsPerDay': 4, 'minutesPerDay': 16},
             3: {'level': 2, 'name': 'Curious Explorer', 'ages': '3 to 4 years', 'topicsPerDay': 5, 'minutesPerDay': 20}}[age]
    days = OrderedDict()
    for r in rows:
        days.setdefault(r['day'], []).append(r)
    out_days = []
    for d, rs in days.items():
        m = rs[0]['month']; diff = difficulty(age, m)
        review = rs[0]['dow'] == 7
        topics = []
        for r in rs:
            tid = f'a{age}-d{d:03d}-t{r["slot"]}'
            if r['revday'] == '':
                revision = OrderedDict([('type', 'warmup'), ('component', 'song_player'), ('durationSec', 60),
                                        ('prompt', 'Hello song: sing the child\'s name and wave.'), ('voice', 'Hello, {childName}! Wave hello! Let\'s play!')])
            else:
                rv_items = items_of(r.get('rev_examples', ''))[:2]
                revision = OrderedDict([('type', 'quick_recall'), ('component', 'quick_recall'), ('durationSec', 60),
                                        ('fromDay', r['revday']), ('fromTopicId', f'a{age}-d{r["revday"]:03d}-t{r["rev_slot"]}'),
                                        ('fromSkillArea', r['rev_area']), ('fromTopic', r['rev_topic']),
                                        ('prompt', r['rev_recall'] + '.'),
                                        ('voice', f'Remember this? {r["rev_topic"]}!' if not r['rev_topic'].startswith('Story') else 'Remember our story?'),
                                        ('items', asset_list(rv_items, 'tap_reveal')),
                                        ('mode', 'with_parent' if r.get('rev_act') and r['rev_dom'] in ('FEEL', 'MOVE', 'ART', 'HABIT', 'STORY', 'TOGETHER') else 'solo')])
            t = OrderedDict()
            t['id'] = tid; t['order'] = r['slot']
            t['revisionFirst'] = revision
            t['skillArea'] = r['area']; t['skillAreaId'] = r['dom']
            t['topic'] = r['topic']; t['learningGoal'] = objective(r)
            t['examples'] = items_of(r['examples'])
            t.update(build_activity(r, age, diff))
            t['minutes'] = r['minutes']
            topics.append(t)
        first = rs[0]
        title = first['topic'].replace('Story: ', '') if review else f'{first["topic"]} and more'
        out_days.append(OrderedDict([
            ('day', d), ('id', f'a{age}-d{d:03d}'), ('week', first['week']), ('dayOfWeek', first['dow']), ('month', m), ('theme', first['theme']),
            ('type', 'story_and_review' if review else 'lesson'), ('title', title), ('unlock', {'rule': 'weekly', 'opensOnDay': (first['week'] - 1) * 7 + 1}),
            ('minutes', sum(t['minutes'] for t in topics)), ('difficulty', diff),
            ('intro', {'voice': f'Hi {{childName}}! Today we have {len(topics)} fun things to do. Ready?'}),
            ('topics', topics),
            ('outro', {'voice': 'Hooray! You finished today\'s adventure! See you tomorrow!', 'stars': 3}),
            ('parentSummary', 'Today {childName} practised: ' + '; '.join(f'{t["skillArea"].lower()} ({t["topic"]})' for t in topics) + '.'),
        ]))
    return OrderedDict([('schemaVersion', '1.0'), ('levelInfo', level), ('components', COMPONENT_DOCS),
        ('voiceDefaults', {'@praise': PRAISE, '@retry': RETRY, '@next': ['Great job! Time for the next one.', 'Yay! On to the next one.', 'Brilliant! What\'s next?']}),
        ('placeholders', {'{childName}': 'the child\'s first name from onboarding', '{target}': 'the item being asked for in the current round', '{item}': 'the current item', '{colour}': 'the target colour', '{instrument}': 'the requested instrument'}),
        ('days', out_days)])

def md(age, spec):
    os.makedirs(f'readable/age{age}', exist_ok=True)
    bym = {}
    for d in spec['days']:
        bym.setdefault(d['month'], []).append(d)
    for m, ds in bym.items():
        L = [f'# Age {age}, month {m}: {ds[0]["theme"]}', '', f'Days {ds[0]["day"]} to {ds[-1]["day"]}. {spec["levelInfo"]["topicsPerDay"]} topics a day, about {spec["levelInfo"]["minutesPerDay"]} minutes. Each topic starts with a 1-minute revision.', '']
        for d in ds:
            L += [f'## Day {d["day"]}: {d["title"]}', '', f'Week {d["week"]}, day {d["dayOfWeek"]} of the week · {"Story and review day" if d["type"] != "lesson" else "Lesson day"} · {d["minutes"]} min', '']
            for t in d['topics']:
                rv = t['revisionFirst']
                L += [f'### Topic {t["order"]}: {t["topic"]} ({t["skillArea"]})', '']
                if rv['type'] == 'warmup':
                    L += [f'- **Warm-up (1 min):** {rv["prompt"]}']
                else:
                    L += [f'- **Revision first (1 min):** Day {rv["fromDay"]}, {rv["fromTopic"]} ({rv["fromSkillArea"]}). {rv["prompt"]}']
                L += [f'- **Learning goal:** {t["learningGoal"]}',
                      f'- **Activity:** {t["activity"]} · {"with a parent" if t["mode"] == "with_parent" else "solo"}{" · off screen" if t["offScreen"] else ""} · component `{t["component"]}` · 3 min',
                      f'- **How it works:** {t["howItWorks"]}',
                      '- **Flow:**'] + [f'    {i}. {s}' for i, s in enumerate(t['steps'], 1)]
                L += [f'- **Voice:** "{t["voice"]["intro"]}" Then: "{t["voice"]["prompt"] if isinstance(t["voice"].get("prompt"), str) else ""}"']
                if 'parentCard' in t:
                    L += [f'- **Parent card:** {" ".join(t["parentCard"]["do"])} *Why: {t["parentCard"]["why"]}*']
                if t['examples']:
                    L += [f'- **Content:** {", ".join(t["examples"])}']
                L += [f'- **Done when:** {t["done"]}', '']
            L += [f'**Parent summary:** {d["parentSummary"]}', '', '---', '']
        open(f'readable/age{age}/month-{m:02d}.md', 'w').write('\n'.join(L))

if __name__ == '__main__':
    os.makedirs('spec', exist_ok=True)
    assets = {}
    for age in (2, 3):
        spec = build(age)
        json.dump(spec, open(f'spec/age{age}_level{age - 1}.json', 'w'), indent=1, ensure_ascii=False)
        md(age, spec)
        for d in spec['days']:
            for t in d['topics']:
                for c in t['content'] + t['revisionFirst'].get('items', []):
                    for kind in ('image', 'voice', 'sound'):
                        if kind in c:
                            assets.setdefault(c[kind], {'file': c[kind], 'type': kind, 'label': c['label'], 'usedBy': 0, 'firstDay': f'age{age} day {d["day"]}'})
                            assets[c[kind]]['usedBy'] += 1
        print('age', age, 'days', len(spec['days']), 'topics', sum(len(d['topics']) for d in spec['days']), 'components used', len({t['component'] for d in spec['days'] for t in d['topics']}))
    with open('spec/assets_manifest.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['file', 'type', 'label', 'usedBy', 'firstDay']); w.writeheader()
        for a in sorted(assets.values(), key=lambda x: (x['type'], x['file'])): w.writerow(a)
    print('assets', len(assets))
