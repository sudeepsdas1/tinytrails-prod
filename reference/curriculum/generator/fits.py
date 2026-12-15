# Which activity suits which topic: (include keywords or None, exclude keywords or None). Case-insensitive.
FINE = ['stacking', 'scribbl', 'pages', 'painting', 'scooping', 'tracing', 'tearing', 'threading', 'playdough', 'copying']
FITS2 = {
 ('LANG', 'Tap and hear'): (None, ['following', 'telling', 'answering', 'talking', 'two-word', 'three-word', 'asking']),
 ('LANG', 'Find it'): (None, ['following', 'telling', 'answering', 'talking', 'two-word', 'three-word', 'asking']),
 ('LANG', 'Word walk'): (None, ['following', 'telling', 'talking', 'asking', 'two-word', 'three-word']),
 ('LANG', 'Point and say'): (None, ['following', 'telling']),
 ('LANG', 'Do what I say'): (['following'], None),
 ('LANG', 'Tell me about it'): (['telling', 'answering', 'talking', 'two-word', 'three-word', 'asking', 'describing'], None),
 ('SOUND', 'Sound guess'): (['sounds at home', 'animal sounds', 'sounds outside', 'vehicle sound', 'instrument'], None),
 ('SOUND', 'Rhyme along'): (['rhyme', 'rhymes'], None),
 ('SOUND', 'Rhyme match'): (['rhyming', 'rhyme time'], None),
 ('SOUND', 'Listen and tap'): (['same or different', 'loud', 'long and short', 'fast and slow', 'where is'], None),
 ('SOUND', 'Clap with me'): (['clap', 'beat', 'rhythm'], None),
 ('SOUND', 'Sound walk'): (['sounds at home', 'sounds outside', 'where is', 'loud'], None),
 ('SOUND', 'First-sound game'): (['first sound', 'letters in my name', 'sound hunt'], None),
 ('SHAPE', 'Shape puzzle'): (['circle', 'square', 'triangle', 'shape', 'round', 'matching'], None),
 ('SHAPE', 'Toy test'): (['in and', 'on and', 'under', 'up and', 'inside', 'front', 'full'], None),
 ('SHAPE', 'Build it'): (['big', 'bigger', 'tall', 'long', 'biggest', 'size', 'heavy', 'pictures from shapes'], None),
 ('SHAPE', 'Shape hunt'): (None, ['in and', 'on and', 'under', 'up and', 'inside', 'front', 'full', 'heavy']),
 ('COL', 'Colour pop'): (None, ['mixing', 'light and dark']),
 ('COL', 'Colour basket'): (None, ['mixing']),
 ('COL', 'Colour hunt'): (None, ['mixing']),
 ('COL', 'Sock sort'): (None, ['mixing', 'light and dark']),
 ('COL', 'Mix it'): (['mixing', 'light and dark'], None),
 ('THINK', 'Peekaboo'): (['peekaboo', 'hidden'], None),
 ('THINK', 'Hide and find'): (['peekaboo', 'hidden'], None),
 ('THINK', 'Memory pairs'): (['matching pairs', 'remember', 'same and different', 'matching faces'], None),
 ('THINK', 'Puzzle time'): (['puzzle', 'half'], None),
 ('THINK', 'Sort it out'): (['sort', 'goes together', 'different', 'same and'], None),
 ('THINK', 'Tap and see'): (['cause', 'what happens next', 'first this', 'morning in order'], None),
 ('THINK', 'Shadow match'): (['shadow', 'matching faces', 'which instrument', 'goes together'], None),
 ('THINK', "What's missing?"): (['missing', 'remember'], None),
 ('THINK', 'Copy the pattern'): (['pattern'], None),
 ('MOVE', 'Move with me'): (None, FINE),
 ('MOVE', 'Copy the moves'): (None, FINE),
 ('MOVE', 'Finger trace'): (['tracing', 'copying'], None),
 ('MOVE', 'Hands on'): (FINE, None),
 ('ART', 'Little band'): (['song', 'band', 'singing', 'dance', 'shaker'], None),
 ('ART', 'Magic paint'): (['paint', 'printing', 'stamp', 'drawing', 'collage'], None),
 ('ART', 'Make it'): (['shaker', 'printing', 'stamp', 'collage', 'masks', 'painting', 'sponge', 'towers'], None),
 ('ART', 'Pretend play'): (['pretend', 'puppet', 'dress-up', 'towers'], None),
 ('ART', 'Sing and move'): (['song', 'dance', 'singing', 'clapping'], None),
 ('HABIT', 'Do it with me'): (['washing', 'brushing', 'wiping', 'eating', 'bedtime', 'drinking', 'fruit', 'potty', 'bath', 'toys away', 'covering', 'quiet time', 'shoes'], None),
 ('HABIT', 'What comes next?'): (['washing', 'brushing', 'bedtime', 'bath', 'potty', 'shoes', 'eating'], None),
 ('HABIT', 'Safe or not safe?'): (['small things', 'safety', 'holding hands', 'seat', 'hot', 'sun hat', 'stairs', 'telling', 'staying close', 'gentle'], None),
}
EXTRA2 = {
 'LANG': [('Do what I say', 'With parent', 'Parent gives a fun 2-step instruction ({items}). The child does it, then gives the parent one to do.'),
          ('Tell me about it', 'With parent', '{topic}: during play, parent asks a simple question. When the child answers, repeat it back with one more word.')],
 'SOUND': [('Rhyme match', 'Solo', '{topic}: two pictures appear ({items}). The child taps the bell if they sound the same at the end.'),
           ('First-sound game', 'With parent', '{topic}: say the word slowly, stretching the first sound (mmm-ummy). The child copies, then finds something that starts the same way.')],
 'COL': [('Mix it', 'With parent', '{topic}: put yellow and blue paint (or food colouring in water) side by side, mix with a spoon and watch the colour change. Name the colours together.')],
 'THINK': [('Tap and see', 'Solo', '{topic}: the child taps something on screen, watches what happens, then guesses what comes next.'),
           ('Shadow match', 'Solo', '{topic}: the child drags each picture ({items}) to its matching shadow or sound.'),
           ("What's missing?", 'With parent', '{topic}: put 2 or 3 real toys out, cover them, take one away and ask what is missing.'),
           ('Copy the pattern', 'With parent', '{topic}: parent claps and stomps a short pattern (clap, stomp, clap, stomp). The child copies, then makes one for the parent.')],
}
FITS3 = {
 ('LANG', 'Find and say'): (None, ['instructions', 'retelling', 'telling', 'yesterday', 'asking', 'how', 'why', 'sentences', 'i, you', 'me:']),
 ('LANG', 'Story cards'): (['story', 'retelling', 'first, next', 'telling', 'yesterday'], None),
 ('LANG', 'Talk walk'): (None, ['retelling', 'instructions']),
 ('PHON', 'Rhyme pop'): (['rhym'], None),
 ('PHON', 'I spy sounds'): (['sound'], None),
 ('PHON', 'Clap the beats'): (['beat', 'clapping', 'joining'], None),
 ('PHON', 'Sound match'): (['sound', 'blending'], ['review']),
 ('PHON', 'Rhyme song'): (['rhyme', 'rhyming'], None),
 ('PHON', 'Robot talk'): (['blending', 'joining', 'last sounds'], None),
 ('LETTERS', 'Letter friends'): (['letters ', 'letter ', 'small letters'], ['alphabet', 'spelling', 'straight']),
 ('LETTERS', 'Letter hunt'): (['letter', 'signs', 'capital'], ['spelling']),
 ('LETTERS', 'Sand letter'): (['letters ', 'letter of', 'small letters', 'straight'], None),
 ('LETTERS', 'Book time'): (['book', 'left to right', 'signs'], None),
 ('LETTERS', 'Letter match'): (['matching', 'capital', 'straight', 'letters '], ['spelling']),
 ('LETTERS', 'Name builder'): (['name'], None),
 ('LETTERS', 'Alphabet song'): (['alphabet'], None),
 ('WRITE', 'Finger trace'): (['line', 'circle', 'cross', 'zig', 'wave', 'tracing', 'dot', 'letter', 'slant'], None),
 ('WRITE', 'Crayon time'): (None, ['tearing', 'playdough', 'lacing', 'scissors']),
 ('WRITE', 'Squeeze and roll'): (['holding', 'tearing', 'playdough', 'lacing', 'scissors', 'pinch'], None),
 ('WRITE', 'Magic trail'): (['line', 'zig', 'wave', 'slant', 'dot'], None),
 ('SHAPE', 'Pattern train'): (['pattern', 'order'], None),
 ('SHAPE', 'Shape hunt'): (['circle', 'rectangle', 'oval', 'star', 'diamond', 'ball and box', 'cone', 'shapes in real'], None),
 ('SHAPE', 'Shape builder'): (['circle', 'rectangle', 'oval', 'star', 'diamond', 'pictures made', 'symmetry', 'shape and'], None),
 ('SHAPE', 'Measure it'): (['big', 'long', 'tall', 'heavy', 'full', 'longer', 'left and', 'sorting by'], None),
 ('SHAPE', 'Bead patterns'): (['pattern', 'sorting by'], None),
 ('SCI', 'Little experiment'): (['sink', 'ice', 'seed', 'water', 'wheels', 'push', 'shadows', 'mixing', 'magnets', 'heart', 'touching', 'seeing', 'what plants need', 'weather'], None),
 ('SCI', 'Nature hunt'): (['plants', 'weather', 'animals', 'where animals', 'seed', 'shadows', 'day and night', 'living'], None),
 ('THINK', 'Tray memory'): (['memory', 'missing', 'tray', 'brain'], None),
 ('THINK', 'Puzzle time'): (['puzzle', 'shadow', 'spot', 'maze', 'odd'], None),
 ('ART', 'Art studio'): (['drawing', 'picture', 'printing', 'rubbing', 'painting', 'collage', 'masks', 'party'], None),
 ('ART', 'Make it together'): (['printing', 'rubbing', 'painting', 'collage', 'masks', 'box car', 'party', 'family picture'], None),
 ('ART', 'Sing along'): (['song', 'lullab', 'travel', 'action', 'hello', 'rhythm'], None),
 ('ART', 'Pretend play'): (['pretend', 'puppet', 'shop', 'show and tell'], None),
 ('ART', 'Little band'): (['band', 'rhythm', 'music', 'tapping'], None),
 ('HABIT', 'Do it for real'): (['washing', 'brushing', 'toilet', 'eating', 'dressed', 'drinking', 'tidying', 'bath', 'sleep', 'covering', 'shoes'], None),
 ('HABIT', 'Safe or unsafe?'): (['safe', 'hot', 'staying', 'car seats', 'crossing', 'animals', 'sun', 'who to tell', 'dark'], None),
 ('HABIT', 'Steps in order'): (['washing', 'brushing', 'dressed', 'bath', 'sleep', 'toilet', 'shoes'], None),
 ('HABIT', 'Name game'): (['name'], None),
}
EXTRA3 = {
 'PHON': [('Robot talk', 'With parent', '{topic}: talk like a robot and say a word in slow parts ({items}). The child says the whole word and finds its picture.')],
 'LETTERS': [('Name builder', 'Solo', "{topic}: the letters of the child's name are mixed up. The child drags them into order while the voice helps."),
             ('Alphabet song', 'With parent', '{topic}: sing the alphabet song together slowly while pointing to each letter on screen.')],
 'HABIT': [('Name game', 'With parent', "{topic}: make it a game. Parent asks 'What's your name?' in a funny voice and the child answers in full. Swap roles.")],
}

def fits(spec, topic):
    inc, exc = spec
    t = topic.lower()
    if inc and not any(k in t for k in inc): return False
    if exc and any(k in t for k in exc): return False
    return True

# ---- second options so no topic is stuck with one activity
FITS2.update({
 ('SOUND', 'Sound safari'): (['sounds', 'sound?', 'instrument'], ['first sound', 'long and short', 'loud', 'same or different']),
 ('SOUND', 'Echo game'): (['clap', 'beat', 'rhythm', 'same or different', 'long and short', 'loud'], None),
 ('SOUND', 'Rhyme match'): (['rhym'], None),
 ('SOUND', 'Name sound tap'): (['first sound', 'letters in my name', 'sound hunt'], None),
 ('THINK', 'Memory pairs'): (['matching pairs', 'remember', 'same and different', 'matching faces', 'missing'], None),
 ('THINK', 'Sort it out'): (['sort', 'goes together', 'different', 'same and', 'shadow'], None),
 ('THINK', 'Shadow match'): (['shadow', 'matching faces', 'which instrument', 'goes together', 'sorting', 'different'], None),
 ('THINK', 'Puzzle together'): (['puzzle', 'half', 'matching pairs'], None),
 ('THINK', 'Act it out'): (['cause', 'what happens next', 'first this', 'morning in order', 'peekaboo'], None),
 ('THINK', 'Pattern beats'): (['pattern', 'instrument'], None),
 ('MOVE', 'Tap and build'): (['stacking', 'threading', 'pages', 'painting', 'scribbl', 'scooping', 'tearing', 'playdough'], None),
 ('ART', 'Pretend party'): (['pretend', 'puppet', 'dress-up'], None),
 ('ART', 'Make it'): (['shaker', 'printing', 'stamp', 'collage', 'masks', 'painting', 'sponge', 'towers', 'drawing'], None),
})
EXTRA2['SOUND'] += [('Sound safari', 'Solo', '{topic}: the app plays sounds one by one ({items}). The child taps the matching photo and copies the sound.'),
                    ('Echo game', 'With parent', '{topic}: parent makes a sound or clap pattern, the child echoes it back. Then swap roles.'),
                    ('Name sound tap', 'Solo', "{topic}: the voice says a first sound. The child taps the photo that starts with it (family members, toys, the child's own photo).")]
EXTRA2['THINK'] += [('Puzzle together', 'With parent', '{topic}: do a real puzzle together. Parent hands over one piece at a time and names the picture on it.'),
                    ('Act it out', 'With parent', '{topic}: act it out with toys. Before each step, ask "What comes next?" and let the child show you.'),
                    ('Pattern beats', 'Solo', '{topic}: the app plays a short pattern on a drum and bell. The child taps it back in the same order.')]
EXTRA2['MOVE'] = [('Tap and build', 'Solo', '{topic}: practise the same finger movement on screen (stack, drag, pinch, swipe), then try it for real with a grown-up.')]
EXTRA2['ART'] = [('Pretend party', 'Solo', '{topic}: on screen, the child picks clothes, food or props for a character and the voice plays along.')]

FITS3.update({
 ('PHON', 'Beat drum'): (['beat', 'clapping'], None),
 ('PHON', 'Sound match'): (['sound', 'blending'], None),
 ('LETTERS', 'Story read-along'): (['book', 'left to right'], None),
 ('LETTERS', 'Letter match'): (['matching', 'capital', 'straight', 'letters ', 'spelling'], None),
 ('WRITE', 'Finger gym'): (['tearing', 'playdough', 'lacing', 'scissors', 'holding'], None),
 ('WRITE', 'Draw on screen'): (['drawing', 'copying', 'colouring', 'write', 'writing'], None),
 ('SHAPE', 'Compare it'): (['big', 'long', 'tall', 'heavy', 'full', 'longer', 'left and', 'medium'], None),
 ('SHAPE', 'Shape builder'): (['circle', 'rectangle', 'oval', 'star', 'diamond', 'pictures made', 'symmetry', 'shape and', 'ball and box', 'cone', 'shapes in real'], None),
 ('SHAPE', 'Picture order'): (['order'], None),
 ('ART', 'Pretend scene'): (['pretend', 'puppet', 'shop', 'show and tell'], None),
 ('ART', 'Little band'): (['band', 'rhythm', 'music', 'tapping', 'song', 'lullab', 'travel', 'action', 'hello'], None),
 ('ART', 'Sing along'): (['song', 'lullab', 'travel', 'action', 'hello', 'rhythm', 'band', 'music'], None),
 ('ART', 'Make it together'): (['printing', 'rubbing', 'painting', 'collage', 'masks', 'box car', 'party', 'family picture', 'drawing'], None),
 ('ART', 'Art studio'): (['drawing', 'picture', 'printing', 'rubbing', 'painting', 'collage', 'masks', 'party', 'box car'], None),
})
EXTRA3['PHON'] += [('Beat drum', 'Solo', '{topic}: the voice says a word ({items}). The child taps the drum once for each beat.')]
EXTRA3['LETTERS'] += [('Story read-along', 'Solo', '{topic}: an animated picture book. Words light up left to right as the voice reads, and the child turns the pages.')]
EXTRA3['WRITE'] = [('Finger gym', 'Solo', '{topic}: on-screen finger games: pinch, drag and snip, then try the real thing with a grown-up.'),
                   ('Draw on screen', 'Solo', '{topic}: the child draws with a finger on screen while the voice guides each step.')]
EXTRA3['SHAPE'] = [('Compare it', 'Solo', '{topic}: the child taps the one the voice asks for: the biggest, the longest, the heaviest, the fullest.'),
                   ('Picture order', 'With parent', '{topic}: lay out photos or drawings of your day. The child puts them in order and tells you about each one.')]
EXTRA3['ART'] = [('Pretend scene', 'Solo', '{topic}: on screen, the child sets up a pretend scene (a shop, a clinic, a stage) and the voice plays along.')]
FITS2[('SOUND', 'Rhyme along')] = (['rhym'], None)
FITS2[('SOUND', 'Sound safari')] = (['sounds', 'sound?', 'instrument', 'vehicle sound'], ['first sound', 'long and short', 'loud', 'same or different'])
FITS3[('SHAPE', 'Shape hunt')] = (['circle', 'rectangle', 'oval', 'star', 'diamond', 'ball and box', 'cone', 'shapes in real', 'pictures made', 'symmetry'], None)
FITS2.update({
 ('NUM', 'How many?'): (None, ['first', 'song', 'saying', 'finger', 'actions', 'one for you']),
 ('NUM', 'Count and tap'): (None, ['song', 'first', 'saying']),
 ('NUM', 'Number song'): (['song', 'saying', 'finger', 'counting to', 'actions', 'one and', 'numbers'], None),
 ('NUM', 'Snack counting'): (None, ['song', 'finger', 'actions', 'first']),
 ('NUM', 'Line up'): (['first', 'last', 'one for you'], None),
})
EXTRA2['NUM'] = [('Line up', 'With parent', '{topic}: line up 3 toys for a race (or share them out one each). Ask which is first and which is last, then swap and ask again.')]
FITS3.update({
 ('NUM', 'Count and tap'): (None, ['first, second', 'number line', 'order', 'down from']),
 ('NUM', 'Number match'): (['numbers', 'matching', 'order', 'how many', 'last number', 'same', 'more and fewer'], None),
 ('NUM', 'Number hunt'): (['numbers', 'hunt', 'order', 'saying'], None),
 ('NUM', 'Snack maths'): (['more', 'fewer', 'one more', 'one less', 'together', 'give me', 'same', 'counting'], None),
 ('NUM', 'Countdown and races'): (['down from', 'number line', 'first, second', 'order'], None),
 ('PHON', 'Rhyme song'): (['rhyme', 'rhyming'], ["doesn't"]),
})
EXTRA3['NUM'] = [('Countdown and races', 'With parent', '{topic}: count down together (5, 4, 3, 2, 1, blast off!), jump along numbers on the floor, or line up toys for a race and say who is first, second and third.')]
FITS2[('LANG', 'Word walk')] = (None, ['following', 'telling', 'talking', 'asking', 'two-word', 'three-word', 'feeling', 'sound words', 'describing', 'colour words', 'routine', 'action', 'go and stop', "'me'"])
FITS3[('PHON', 'Odd rhyme out')] = (["doesn't"], None)
EXTRA3['PHON'] += [('Odd rhyme out', 'With parent', "{topic}: say 3 words (cat, hat, dog). The child shouts 'Oops!' at the one that doesn't rhyme. Then the child tries to trick you.")]
