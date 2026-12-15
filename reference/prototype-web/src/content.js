// Tiny Trails — Level 1 (age 2 to 3) content engine.
// Builds 365 daily chapters from content banks and varied activity formats.
// Everything is deterministic per day, so chapter 42 is always the same chapter.

export const LEVEL = { id: 1, name: 'Little Explorer', ages: '2–3', days: 365 };

// ---------- Content banks ----------
// e: emoji, n: name, a: article, says: sound or line, col: colour id, cat: category
const I = (id, e, n, extra = {}) => ({ id, e, n, a: /^[aeiou]/i.test(n) ? 'an' : 'a', ...extra });

export const ITEMS = Object.fromEntries([
  // farm and pets
  I('dog', '🐶', 'dog', { cat: 'animal', says: 'woof woof', col: 'brown' }),
  I('cat', '🐱', 'cat', { cat: 'animal', says: 'meow', col: 'orange' }),
  I('cow', '🐮', 'cow', { cat: 'animal', says: 'moo', col: 'white' }),
  I('duck', '🦆', 'duck', { cat: 'animal', says: 'quack quack', col: 'green' }),
  I('hen', '🐔', 'hen', { cat: 'animal', says: 'cluck cluck', col: 'white' }),
  I('horse', '🐴', 'horse', { cat: 'animal', says: 'neigh', col: 'brown' }),
  I('sheep', '🐑', 'sheep', { cat: 'animal', says: 'baa baa', col: 'white' }),
  I('pig', '🐷', 'pig', { cat: 'animal', says: 'oink oink', col: 'pink' }),
  I('goat', '🐐', 'goat', { cat: 'animal', says: 'maa maa', col: 'white' }),
  I('rabbit', '🐰', 'bunny', { cat: 'animal', says: 'hop hop', col: 'white' }),
  I('mouse', '🐭', 'mouse', { cat: 'animal', says: 'squeak squeak', col: 'grey' }),
  I('fish', '🐟', 'fish', { cat: 'animal', says: 'blub blub', col: 'blue' }),
  I('chick', '🐥', 'chick', { cat: 'animal', says: 'cheep cheep', col: 'yellow' }),
  // wild animals and birds
  I('lion', '🦁', 'lion', { cat: 'animal', says: 'roar', col: 'yellow' }),
  I('tiger', '🐯', 'tiger', { cat: 'animal', says: 'grrr', col: 'orange' }),
  I('elephant', '🐘', 'elephant', { cat: 'animal', says: 'pawoo', col: 'grey' }),
  I('monkey', '🐵', 'monkey', { cat: 'animal', says: 'ooh ooh aah aah', col: 'brown' }),
  I('bear', '🐻', 'bear', { cat: 'animal', says: 'grr grr', col: 'brown' }),
  I('giraffe', '🦒', 'giraffe', { cat: 'animal', says: 'munch munch', col: 'yellow' }),
  I('zebra', '🦓', 'zebra', { cat: 'animal', says: 'neigh', col: 'black' }),
  I('frog', '🐸', 'frog', { cat: 'animal', says: 'ribbit', col: 'green' }),
  I('owl', '🦉', 'owl', { cat: 'animal', says: 'hoo hoo', col: 'brown' }),
  I('snake', '🐍', 'snake', { cat: 'animal', says: 'hiss', col: 'green' }),
  I('penguin', '🐧', 'penguin', { cat: 'animal', says: 'squawk', col: 'black' }),
  I('bee', '🐝', 'bee', { cat: 'animal', says: 'buzz buzz', col: 'yellow' }),
  I('bird', '🐦', 'bird', { cat: 'animal', says: 'tweet tweet', col: 'blue' }),
  I('parrot', '🦜', 'parrot', { cat: 'animal', says: 'hello hello', col: 'green' }),
  I('peacock', '🦚', 'peacock', { cat: 'animal', says: 'may-awe', col: 'blue' }),
  I('butterfly', '🦋', 'butterfly', { cat: 'animal', says: 'flutter flutter', col: 'blue' }),
  I('turtle', '🐢', 'turtle', { cat: 'animal', says: 'slow and steady', col: 'green' }),
  I('whale', '🐳', 'whale', { cat: 'animal', says: 'splash', col: 'blue' }),
  I('crocodile', '🐊', 'crocodile', { cat: 'animal', says: 'snap snap', col: 'green' }),
  // food
  I('apple', '🍎', 'apple', { cat: 'food', col: 'red' }),
  I('banana', '🍌', 'banana', { cat: 'food', col: 'yellow' }),
  I('grapes', '🍇', 'grapes', { cat: 'food', col: 'purple', a: 'some' }),
  I('orange', '🍊', 'orange', { cat: 'food', col: 'orange' }),
  I('mango', '🥭', 'mango', { cat: 'food', col: 'orange' }),
  I('watermelon', '🍉', 'watermelon', { cat: 'food', col: 'green' }),
  I('strawberry', '🍓', 'strawberry', { cat: 'food', col: 'red' }),
  I('carrot', '🥕', 'carrot', { cat: 'food', col: 'orange' }),
  I('broccoli', '🥦', 'broccoli', { cat: 'food', col: 'green', a: 'some' }),
  I('corn', '🌽', 'corn', { cat: 'food', col: 'yellow', a: 'some' }),
  I('tomato', '🍅', 'tomato', { cat: 'food', col: 'red' }),
  I('bread', '🍞', 'bread', { cat: 'food', col: 'brown', a: 'some' }),
  I('milk', '🥛', 'milk', { cat: 'food', col: 'white', a: 'some' }),
  I('egg', '🥚', 'egg', { cat: 'food', col: 'white' }),
  I('cheese', '🧀', 'cheese', { cat: 'food', col: 'yellow', a: 'some' }),
  I('blueberries', '🫐', 'blueberries', { cat: 'food', col: 'blue', a: 'some' }),
  I('lemon', '🍋', 'lemon', { cat: 'food', col: 'yellow' }),
  I('cookie', '🍪', 'cookie', { cat: 'food', col: 'brown' }),
  // vehicles
  I('car', '🚗', 'car', { cat: 'vehicle', says: 'beep beep', col: 'red' }),
  I('bus', '🚌', 'bus', { cat: 'vehicle', says: 'honk honk', col: 'yellow' }),
  I('train', '🚂', 'train', { cat: 'vehicle', says: 'choo choo', col: 'green' }),
  I('plane', '✈️', 'aeroplane', { cat: 'vehicle', says: 'zoom', col: 'white' }),
  I('boat', '⛵', 'boat', { cat: 'vehicle', says: 'splish splash', col: 'white' }),
  I('bike', '🚲', 'bicycle', { cat: 'vehicle', says: 'ring ring', col: 'green' }),
  I('truck', '🚚', 'truck', { cat: 'vehicle', says: 'vroom vroom', col: 'blue' }),
  I('firetruck', '🚒', 'fire engine', { cat: 'vehicle', says: 'nee naw nee naw', col: 'red' }),
  I('ambulance', '🚑', 'ambulance', { cat: 'vehicle', says: 'wee-oo wee-oo', col: 'white' }),
  I('tractor', '🚜', 'tractor', { cat: 'vehicle', says: 'chug chug', col: 'green' }),
  I('helicopter', '🚁', 'helicopter', { cat: 'vehicle', says: 'whirr whirr', col: 'blue' }),
  I('rocket', '🚀', 'rocket', { cat: 'vehicle', says: 'whoosh', col: 'red' }),
  // home and things
  I('spoon', '🥄', 'spoon', { cat: 'home', col: 'grey' }),
  I('cup', '🥤', 'cup', { cat: 'home', col: 'red' }),
  I('bed', '🛏️', 'bed', { cat: 'home', col: 'blue' }),
  I('ball', '⚽', 'ball', { cat: 'home', col: 'white' }),
  I('book', '📖', 'book', { cat: 'home', col: 'white' }),
  I('teddy', '🧸', 'teddy bear', { cat: 'home', col: 'brown' }),
  I('shoes', '👟', 'shoes', { cat: 'home', col: 'blue', a: 'some' }),
  I('hat', '🧢', 'cap', { cat: 'home', col: 'blue' }),
  I('umbrella', '☂️', 'umbrella', { cat: 'home', col: 'purple' }),
  I('soap', '🧼', 'soap', { cat: 'home', col: 'blue', a: 'some' }),
  I('toothbrush', '🪥', 'toothbrush', { cat: 'home', col: 'blue' }),
  I('chair', '🪑', 'chair', { cat: 'home', col: 'brown' }),
  I('key', '🔑', 'key', { cat: 'home', col: 'yellow' }),
  I('clock', '⏰', 'clock', { cat: 'home', col: 'red' }),
  I('balloon', '🎈', 'balloon', { cat: 'home', col: 'red' }),
  I('house', '🏠', 'house', { cat: 'home', col: 'brown' }),
  // body
  I('eyes', '👀', 'eyes', { cat: 'body', a: 'your', touch: 'Blink your eyes' }),
  I('nose', '👃', 'nose', { cat: 'body', a: 'your', touch: 'Touch your nose' }),
  I('mouth', '👄', 'mouth', { cat: 'body', a: 'your', touch: 'Open your mouth wide' }),
  I('ear', '👂', 'ears', { cat: 'body', a: 'your', touch: 'Touch your ears' }),
  I('hand', '✋', 'hands', { cat: 'body', a: 'your', touch: 'Wave your hands' }),
  I('foot', '🦶', 'feet', { cat: 'body', a: 'your', touch: 'Stamp your feet' }),
  I('tooth', '🦷', 'teeth', { cat: 'body', a: 'your', touch: 'Show your teeth' }),
  I('tongue', '👅', 'tongue', { cat: 'body', a: 'your', touch: 'Stick out your tongue' }),
  I('arm', '💪', 'arms', { cat: 'body', a: 'your', touch: 'Stretch your arms up high' }),
  I('leg', '🦵', 'legs', { cat: 'body', a: 'your', touch: 'Lift one leg' }),
  // family
  I('baby', '👶', 'baby', { cat: 'family' }),
  I('mum', '👩', 'mummy', { cat: 'family' }),
  I('dad', '👨', 'daddy', { cat: 'family' }),
  I('grandma', '👵', 'grandma', { cat: 'family' }),
  I('grandpa', '👴', 'grandpa', { cat: 'family' }),
  I('brother', '👦', 'brother', { cat: 'family' }),
  I('sister', '👧', 'sister', { cat: 'family' }),
  I('family', '👨‍👩‍👧', 'family', { cat: 'family' }),
  // nature and weather
  I('sun', '☀️', 'sun', { cat: 'nature', col: 'yellow' }),
  I('moon', '🌙', 'moon', { cat: 'nature', col: 'yellow' }),
  I('star', '⭐', 'star', { cat: 'nature', col: 'yellow' }),
  I('cloud', '☁️', 'cloud', { cat: 'nature', col: 'white' }),
  I('rain', '🌧️', 'rain', { cat: 'nature', col: 'blue', a: 'the' }),
  I('rainbow', '🌈', 'rainbow', { cat: 'nature' }),
  I('snow', '❄️', 'snowflake', { cat: 'nature', col: 'white' }),
  I('tree', '🌳', 'tree', { cat: 'nature', col: 'green' }),
  I('flower', '🌼', 'flower', { cat: 'nature', col: 'yellow' }),
  I('leaf', '🍃', 'leaf', { cat: 'nature', col: 'green' }),
  I('fire', '🔥', 'fire', { cat: 'nature', col: 'orange' }),
  I('ice', '🧊', 'ice', { cat: 'nature', col: 'blue', a: 'some' }),
  I('rose', '🌹', 'rose', { cat: 'nature', col: 'red' }),
  I('cherryb', '🌸', 'pink flower', { cat: 'nature', col: 'pink' }),
  // music
  I('drum', '🥁', 'drum', { cat: 'music', says: 'boom boom', inst: 'drum' }),
  I('bell', '🔔', 'bell', { cat: 'music', says: 'ding dong', inst: 'bell' }),
  I('piano', '🎹', 'piano', { cat: 'music', says: 'plink plonk', inst: 'piano' }),
  I('trumpet', '🎺', 'trumpet', { cat: 'music', says: 'toot toot', inst: 'trumpet' }),
  I('guitar', '🎸', 'guitar', { cat: 'music', says: 'strum strum', inst: 'guitar' }),
  // feelings
  I('happy', '😀', 'happy', { cat: 'feeling', line: 'Happy! A big smile.' }),
  I('sad', '😢', 'sad', { cat: 'feeling', line: 'Sad. A little tear.' }),
  I('angry', '😠', 'angry', { cat: 'feeling', line: 'Angry! Grrr. Take a big breath.' }),
  I('scared', '😨', 'scared', { cat: 'feeling', line: 'Scared. A hug helps.' }),
  I('sleepy', '😴', 'sleepy', { cat: 'feeling', line: 'Sleepy. Yawn!' }),
  I('surprised', '😮', 'surprised', { cat: 'feeling', line: 'Surprised! Oh wow!' }),
].map((x) => [x.id, x]));

export const COLOURS = {
  red: { n: 'red', hex: '#EF4444' }, blue: { n: 'blue', hex: '#3B82F6' },
  yellow: { n: 'yellow', hex: '#FACC15' }, green: { n: 'green', hex: '#22C55E' },
  orange: { n: 'orange', hex: '#FB923C' }, purple: { n: 'purple', hex: '#A855F7' },
  pink: { n: 'pink', hex: '#F472B6' }, brown: { n: 'brown', hex: '#A16207' },
  black: { n: 'black', hex: '#1F2937' }, white: { n: 'white', hex: '#FFFFFF' },
};
export const SHAPES = { circle: 'circle', square: 'square', triangle: 'triangle' };

// Month themes: the "spiral" theme for each month of the year
export const MONTHS = [
  { n: 'Hello, Me!', e: '🧒', bg: '#FFF1E0', pool: ['eyes', 'nose', 'mouth', 'ear', 'hand', 'foot', 'tooth', 'tongue', 'arm', 'leg'],
    formats: ['look_listen', 'body_touch', 'tap_find', 'move_with_me', 'feelings_face', 'trace'] },
  { n: 'My Family & Home', e: '🏠', bg: '#FDF2F8', pool: ['mum', 'dad', 'baby', 'grandma', 'grandpa', 'brother', 'sister', 'spoon', 'cup', 'bed', 'ball', 'book', 'teddy', 'chair'],
    formats: ['look_listen', 'tap_find', 'what_is_it_for', 'peekaboo', 'story_time', 'puzzle'] },
  { n: 'Colours Everywhere', e: '🎨', bg: '#EEF6FF', pool: ['apple', 'banana', 'frog', 'whale', 'strawberry', 'lemon', 'leaf', 'blueberries', 'firetruck', 'chick', 'broccoli', 'fish'],
    formats: ['look_listen', 'bubble_pop', 'which_basket', 'magic_paint', 'tap_colour', 'count_tap'] },
  { n: 'Farm & Pet Friends', e: '🐮', bg: '#F0FDF4', pool: ['cow', 'dog', 'cat', 'duck', 'hen', 'horse', 'sheep', 'pig', 'goat', 'rabbit', 'chick', 'mouse'],
    formats: ['look_listen', 'sound_guess', 'tap_find', 'shadow_match', 'match_pairs', 'move_with_me'] },
  { n: 'Yummy Food', e: '🍎', bg: '#FFF7ED', pool: ['apple', 'banana', 'grapes', 'orange', 'mango', 'watermelon', 'carrot', 'broccoli', 'corn', 'tomato', 'bread', 'milk', 'egg', 'cheese'],
    formats: ['look_listen', 'tap_find', 'count_tap', 'puzzle', 'which_basket', 'story_time'] },
  { n: 'Shapes & Sizes', e: '🔺', bg: '#F5F3FF', pool: ['ball', 'balloon', 'house', 'clock', 'star', 'book', 'teddy', 'elephant', 'mouse'],
    formats: ['look_shapes', 'tap_shape', 'big_small', 'magic_paint', 'trace', 'puzzle'] },
  { n: 'Things That Go', e: '🚗', bg: '#ECFEFF', pool: ['car', 'bus', 'train', 'plane', 'boat', 'bike', 'truck', 'firetruck', 'ambulance', 'tractor', 'helicopter', 'rocket'],
    formats: ['look_listen', 'sound_guess', 'tap_find', 'big_small', 'count_tap', 'puzzle'] },
  { n: 'Outside We Go', e: '🌈', bg: '#F0F9FF', pool: ['sun', 'moon', 'star', 'cloud', 'rain', 'rainbow', 'snow', 'tree', 'flower', 'leaf', 'butterfly', 'bee'],
    formats: ['look_listen', 'opposites_tap', 'tap_find', 'story_time', 'move_with_me', 'shadow_match'] },
  { n: 'Wild Animals', e: '🦁', bg: '#FEFCE8', pool: ['lion', 'tiger', 'elephant', 'monkey', 'bear', 'giraffe', 'zebra', 'frog', 'owl', 'snake', 'penguin', 'crocodile', 'parrot', 'turtle'],
    formats: ['look_listen', 'sound_guess', 'shadow_match', 'move_with_me', 'match_pairs', 'peekaboo'] },
  { n: 'Feelings & Friends', e: '😊', bg: '#FFF1F2', pool: ['happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised'],
    formats: ['feelings_face', 'story_time', 'tap_find', 'look_listen', 'clap_along', 'what_next'] },
  { n: 'Sounds & Music', e: '🥁', bg: '#F5F3FF', pool: ['drum', 'bell', 'piano', 'trumpet', 'guitar', 'cow', 'dog', 'duck', 'car', 'train', 'bee', 'lion'],
    formats: ['music_play', 'sound_guess', 'clap_along', 'look_listen', 'move_with_me', 'match_pairs'] },
  { n: 'My Busy Day', e: '⏰', bg: '#FFFBEB', pool: ['toothbrush', 'soap', 'spoon', 'bed', 'shoes', 'cup', 'book', 'teddy', 'umbrella', 'clock'],
    formats: ['what_next', 'story_time', 'what_is_it_for', 'look_listen', 'tap_find', 'opposites_tap'] },
];

// Starter pool used for review activities in month 1 (before earlier months exist)
const STARTER = ['dog', 'cat', 'cow', 'duck', 'apple', 'banana', 'ball', 'car', 'sun', 'fish'];

const USES = [
  { q: 'What do we eat with?', a: 'spoon', d: ['ball', 'shoes', 'bed'], line: 'A spoon! Yum yum.' },
  { q: 'What do we sleep in?', a: 'bed', d: ['cup', 'ball', 'umbrella'], line: 'A bed! Night night.' },
  { q: 'What do we drink from?', a: 'cup', d: ['shoes', 'book', 'teddy'], line: 'A cup! Sip sip.' },
  { q: 'What do we brush our teeth with?', a: 'toothbrush', d: ['spoon', 'book', 'ball'], line: 'A toothbrush! Brush brush brush.' },
  { q: 'What do we read?', a: 'book', d: ['banana', 'shoes', 'cup'], line: 'A book! Let’s read a story.' },
  { q: 'What do we wear on our feet?', a: 'shoes', d: ['hat', 'spoon', 'teddy'], line: 'Shoes! Ready to walk.' },
  { q: 'What keeps us dry in the rain?', a: 'umbrella', d: ['bed', 'ball', 'cup'], line: 'An umbrella! Pitter patter.' },
  { q: 'What do we wash our hands with?', a: 'soap', d: ['ball', 'cookie', 'book'], line: 'Soap! Bubbles, bubbles.' },
  { q: 'What do we kick and throw?', a: 'ball', d: ['bed', 'spoon', 'toothbrush'], line: 'A ball! Kick!' },
  { q: 'What do we hug at bedtime?', a: 'teddy', d: ['key', 'spoon', 'shoes'], line: 'A teddy bear! Big cuddle.' },
  { q: 'What do we wear on our head?', a: 'hat', d: ['shoes', 'spoon', 'cup'], line: 'A cap! On your head.' },
  { q: 'What do we sit on?', a: 'chair', d: ['banana', 'cup', 'umbrella'], line: 'A chair! Sit down.' },
];

const ROUTINES = [
  { first: ['sleepy', 'Wake up!'], next: 'toothbrush', d: ['ball', 'umbrella'], line: 'Brush your teeth!' },
  { first: ['hand', 'Hands are dirty.'], next: 'soap', d: ['teddy', 'car'], line: 'Wash with soap!' },
  { first: ['moon', 'It is night time.'], next: 'bed', d: ['ball', 'sun'], line: 'Time for bed!' },
  { first: ['rain', 'It is raining.'], next: 'umbrella', d: ['spoon', 'bed'], line: 'Open the umbrella!' },
  { first: ['shoes', 'Shoes on.'], next: 'tree', d: ['bed', 'toothbrush'], line: 'Let’s go outside!' },
  { first: ['spoon', 'Dinner is ready.'], next: 'bread', d: ['shoes', 'umbrella'], line: 'Yum! Time to eat.' },
  { first: ['ball', 'Playtime is over.'], next: 'teddy', d: ['rain', 'cup'], line: 'Tidy up the toys!' },
  { first: ['book', 'Story time.'], next: 'sleepy', d: ['lion', 'car'], line: 'Then we feel sleepy. Yawn!' },
];

const OPPOSITES = [
  { q: 'Which one is hot?', a: 'fire', b: 'ice', bq: 'Which one is cold?', la: 'Fire is hot! Don’t touch.', lb: 'Ice is cold! Brrr.', from: 1 },
  { q: 'Which one is day?', a: 'sun', b: 'moon', bq: 'Which one is night?', la: 'The sun! It is day time.', lb: 'The moon! It is night time.', from: 1 },
  { q: 'Which one is wet?', a: 'rain', b: 'sun', bq: 'Which one is dry and sunny?', la: 'Rain is wet! Splash.', lb: 'Sunny and dry!', from: 4 },
  { q: 'Which one is fast?', a: 'rocket', b: 'turtle', bq: 'Which one is slow?', la: 'The rocket is fast! Whoosh.', lb: 'The turtle is slow. Slow and steady.', from: 6 },
  { q: 'Which one is loud?', a: 'drum', b: 'mouse', bq: 'Which one is quiet?', la: 'The drum is loud! Boom!', lb: 'The mouse is quiet. Shhh.', from: 6 },
];

const ACTIONS = [
  ['frog', 'Jump like a frog!', 'Jump, jump, jump!'], ['elephant', 'Stomp like an elephant!', 'Stomp, stomp!'],
  ['bird', 'Flap your wings like a bird!', 'Flap, flap, fly!'], ['rabbit', 'Hop like a bunny!', 'Hop, hop, hop!'],
  ['duck', 'Waddle like a duck!', 'Waddle, waddle, quack!'], ['lion', 'Roar like a lion!', 'Big roar!'],
  ['giraffe', 'Stretch up tall like a giraffe!', 'Tall, tall, tall!'], ['fish', 'Wiggle like a fish!', 'Wiggle wiggle!'],
  ['mouse', 'Tiptoe like a mouse!', 'Tiptoe, shhh!'], ['tree', 'Sway like a tree in the wind!', 'Sway, sway.'],
  ['snake', 'Wriggle like a snake!', 'Hisss!'], ['butterfly', 'Flutter like a butterfly!', 'Flutter, flutter.'],
  ['penguin', 'Waddle like a penguin!', 'Waddle, waddle!'], ['monkey', 'Scratch like a monkey!', 'Ooh ooh aah aah!'],
  ['plane', 'Fly like an aeroplane!', 'Arms out, zoom!'], ['star', 'Twinkle your fingers like stars!', 'Twinkle, twinkle.'],
];

// Original short stories. {c} = the child's name.
const STORIES = [
  { id: 'teeth', tags: ['habits', 'body'], title: 'Shiny Teeth', panels: [['🌅', '😴', 'Good morning, {c}! Time to wake up.'], ['🪥', '🦷', 'Brush, brush, brush. Up and down.'], ['💧', '😀', 'Rinse and smile. Shiny teeth!']],
    q: { text: 'What do we brush our teeth with?', a: 'toothbrush', d: 'ball' } },
  { id: 'hands', tags: ['habits'], title: 'Bubbly Hands', panels: [['⚽', '✋', '{c} played outside. Muddy hands!'], ['🧼', '💧', 'Soap and water. Rub, rub, rub!'], ['✨', '😀', 'Clean hands. Now we can eat!']],
    q: { text: 'What do we wash our hands with?', a: 'soap', d: 'teddy' } },
  { id: 'share', tags: ['values', 'family'], title: 'Sharing Is Fun', panels: [['🧸', '👧', '{c} has a teddy. A friend has none.'], ['🤝', '🧸', '{c} shares the teddy. Here you go!'], ['😀', '😀', 'Now both are happy. Sharing is fun!']],
    q: { text: 'How do friends feel when we share?', a: 'happy', d: 'angry' } },
  { id: 'thanks', tags: ['values', 'food'], title: 'Magic Words', panels: [['🍎', '👵', 'Grandma gives {c} an apple.'], ['🗣️', '💛', '{c} says, thank you!'], ['👵', '😀', 'Grandma smiles. Thank you is a magic word.']],
    q: { text: 'What did Grandma give?', a: 'apple', d: 'car' } },
  { id: 'bedtime', tags: ['habits', 'day'], title: 'Night Night', panels: [['🌙', '⭐', 'The moon is up. The stars twinkle.'], ['🛁', '📖', 'Bath, then a story.'], ['🛏️', '😴', 'Into bed. Night night, {c}.']],
    q: { text: 'Where do we sleep?', a: 'bed', d: 'boat' } },
  { id: 'tidy', tags: ['habits', 'home'], title: 'Tidy Up Time', panels: [['🧸', '⚽', 'Toys everywhere! Oh no.'], ['📦', '💪', '{c} puts the toys in the box.'], ['🏠', '😀', 'All tidy! Great helper.']],
    q: { text: 'Who helped tidy up?', a: 'happy', d: 'sad', aText: 'You did!' } },
  { id: 'gentle', tags: ['values', 'animal'], title: 'Gentle Hands', panels: [['🐱', '😺', 'Here is a little cat.'], ['✋', '💛', '{c} pats the cat gently. Soft, soft.'], ['🐱', '💤', 'The cat purrs. Purr, purr.']],
    q: { text: 'Which animal did we pat?', a: 'cat', d: 'lion' } },
  { id: 'veggies', tags: ['food'], title: 'Crunchy Carrots', panels: [['🥕', '🥦', 'Carrots and broccoli for lunch.'], ['😋', '💪', 'Crunch, crunch! Vegetables make us strong.'], ['🍽️', '😀', 'All gone! Yummy.']],
    q: { text: 'Which one is a carrot?', a: 'carrot', d: 'banana' } },
  { id: 'rain', tags: ['nature'], title: 'Rainy Day', panels: [['☁️', '🌧️', 'Clouds come. Pitter patter, rain!'], ['☂️', '👢', '{c} opens the umbrella.'], ['🌈', '😀', 'The rain stops. A rainbow!']],
    q: { text: 'What keeps us dry?', a: 'umbrella', d: 'spoon' } },
  { id: 'seed', tags: ['nature'], title: 'Little Seed', panels: [['🌱', '💧', '{c} plants a little seed and gives it water.'], ['☀️', '🌿', 'The sun shines. The seed grows.'], ['🌼', '😀', 'A flower! Hello, flower.']],
    q: { text: 'What did the seed grow into?', a: 'flower', d: 'car' } },
  { id: 'sorry', tags: ['values', 'feelings'], title: 'Saying Sorry', panels: [['🧱', '😢', 'Oops! The tower fell down. Brother is sad.'], ['🗣️', '💛', '{c} says, sorry!'], ['🧱', '😀', 'Let’s build it again, together.']],
    q: { text: 'How did brother feel when the tower fell?', a: 'sad', d: 'happy' } },
  { id: 'hug', tags: ['feelings', 'family'], title: 'A Big Hug', panels: [['😨', '⛈️', 'Boom! Thunder. {c} feels scared.'], ['🤗', '👩', 'A big, warm hug.'], ['😀', '💛', 'All better. Hugs help.']],
    q: { text: 'What helps when we feel scared?', a: 'hug', d: 'fire', aEmoji: '🤗' } },
  { id: 'park', tags: ['nature', 'body'], title: 'At the Park', panels: [['🌳', '☀️', 'Off to the park! The sun is shining.'], ['🛝', '😀', 'Up the steps. Wheee, down the slide!'], ['🦆', '🍃', 'Look, a duck! Quack quack.']],
    q: { text: 'Which animal did we see?', a: 'duck', d: 'tiger' } },
  { id: 'bath', tags: ['habits', 'body'], title: 'Splashy Bath', panels: [['🛁', '🫧', 'Bath time! Bubbles everywhere.'], ['🦆', '💧', 'Rubber duck goes splash.'], ['🧺', '😀', 'Dry with a towel. Clean and cosy!']],
    q: { text: 'What floats in the bath?', a: 'duck', d: 'bed' } },
  { id: 'help', tags: ['values', 'home', 'family'], title: 'Little Helper', panels: [['🧺', '👨', 'Daddy is folding clothes.'], ['🧦', '💪', '{c} helps. One sock, two socks!'], ['👨', '😀', 'Thank you, little helper!']],
    q: { text: 'How do we feel when we help?', a: 'happy', d: 'angry' } },
  { id: 'friends', tags: ['values', 'feelings'], title: 'Taking Turns', panels: [['🛝', '👦', 'One slide. Two friends.'], ['☝️', '✌️', 'First you, then me. Taking turns!'], ['😀', '😀', 'Wheee! Turns are fair and fun.']],
    q: { text: 'How do friends feel taking turns?', a: 'happy', d: 'angry' } },
];

const RHYMES = [
  ['Clap, clap, clap your hands,', 'clap them just like me!'],
  ['Stamp, stamp, stamp your feet,', 'one, two, three!'],
  ['Pat, pat, pat your knees,', 'pat them nice and slow.'],
  ['Tap, tap, tap the drum,', 'boom, boom, here we go!'],
  ['Wiggle, wiggle, little fingers,', 'wiggle up so high!'],
  ['Twinkle little fingers,', 'like stars up in the sky.'],
];

const PAINT_PICTURES = ['sun', 'house', 'balloons', 'boat', 'icecream', 'flower'];
const TRACES = [
  { id: 'down', from: 'bee', to: 'flower', label: 'Help the bee fly down to the flower!' },
  { id: 'across', from: 'car', to: 'house', label: 'Drive the car to the house!' },
  { id: 'down2', from: 'rain', to: 'leaf', label: 'Make the rain fall on the leaf!' },
  { id: 'across2', from: 'dog', to: 'ball', label: 'Help the dog get the ball!' },
  { id: 'circle', from: 'bee', to: 'bee', label: 'Round and round! Fly the bee in a circle.' },
];

// ---------- Stage and difficulty ----------
export function monthOf(day) { return Math.min(12, Math.floor(((day - 1) * 12) / 365) + 1); }
export function stageOf(day) { const m = monthOf(day); return m <= 3 ? 1 : m <= 8 ? 2 : 3; }
const optionsFor = (stage, rng) => (stage === 1 ? 2 : stage === 2 ? (rng() < 0.5 ? 2 : 3) : 3);
function coloursFor(day) {
  const m = monthOf(day);
  if (m <= 3) return ['red', 'blue', 'yellow', 'green'];
  if (m <= 6) return ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'];
  return ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown', 'white'];
}
function shapesFor(day) { const m = monthOf(day); return m <= 2 ? ['circle', 'square'] : ['circle', 'square', 'triangle']; }
function feelingsFor(day) { const m = monthOf(day); return m <= 4 ? ['happy', 'sad'] : m <= 8 ? ['happy', 'sad', 'angry', 'scared'] : ['happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised']; }
function maxCount(day) { const m = monthOf(day); return m <= 2 ? 2 : m <= 8 ? 3 : 5; }

// ---------- Random helpers ----------
export function rngFor(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sample(rng, arr, n) { return shuffle(rng, arr).slice(0, n); }

// The 3 focus items for a theme in a given week (same items all week, so they stick)
function weekSet(day) {
  const m = monthOf(day); const pool = MONTHS[m - 1].pool;
  const firstDayOfMonth = Math.floor(((m - 1) * 365) / 12) + 1;
  const wk = Math.floor((day - firstDayOfMonth) / 7);
  const out = []; for (let i = 0; i < 3; i++) out.push(pool[(wk * 3 + i) % pool.length]);
  return out;
}
// Review pool: items from earlier months (spaced repetition), or the starter pool
function reviewPool(day, rng, filter) {
  const m = monthOf(day);
  let pool = [];
  if (m === 1) pool = STARTER.slice();
  else for (let k = 0; k < m - 1; k++) pool.push(...MONTHS[k].pool);
  pool = pool.filter((id) => ITEMS[id] && ITEMS[id].cat !== 'feeling' && ITEMS[id].cat !== 'body' && (!filter || filter(ITEMS[id])));
  if (pool.length < 4) pool = STARTER.filter((id) => !filter || filter(ITEMS[id]));
  return pool;
}
function distractors(rng, target, pool, n) {
  const t = ITEMS[target];
  const same = pool.filter((id) => id !== target && ITEMS[id] && ITEMS[id].e !== t.e);
  return sample(rng, same, n);
}

// ---------- Activity builders ----------
// Each returns a step the player can render. `ctx` has day, stage, rng, theme (bool), items
const FORMAT_META = {
  look_listen: { domain: 'Language', icon: '👀', name: 'Look & listen' },
  look_shapes: { domain: 'Shapes', icon: '🔷', name: 'Meet the shapes' },
  tap_find: { domain: 'Language', icon: '👆', name: 'Find it' },
  tap_colour: { domain: 'Colours', icon: '🎨', name: 'Colour hunt' },
  tap_shape: { domain: 'Shapes', icon: '🔺', name: 'Shape hunt' },
  sound_guess: { domain: 'Listening', icon: '👂', name: 'Who says that?' },
  bubble_pop: { domain: 'Colours', icon: '🫧', name: 'Bubble pop' },
  which_basket: { domain: 'Thinking', icon: '🧺', name: 'Sort it' },
  shadow_match: { domain: 'Thinking', icon: '🌑', name: 'Shadow match' },
  count_tap: { domain: 'Numbers', icon: '🔢', name: 'Count with me' },
  big_small: { domain: 'Thinking', icon: '🐘', name: 'Big & small' },
  peekaboo: { domain: 'Thinking', icon: '🙈', name: 'Peekaboo' },
  match_pairs: { domain: 'Memory', icon: '🃏', name: 'Find the pair' },
  puzzle: { domain: 'Thinking', icon: '🧩', name: 'Picture puzzle' },
  opposites_tap: { domain: 'Language', icon: '🔥', name: 'Hot or cold?' },
  what_is_it_for: { domain: 'Everyday world', icon: '🥄', name: 'What is it for?' },
  what_next: { domain: 'Thinking', icon: '➡️', name: 'What comes next?' },
  feelings_face: { domain: 'Feelings', icon: '😀', name: 'Feelings faces', together: true },
  body_touch: { domain: 'Body', icon: '👃', name: 'Touch & show', together: true },
  move_with_me: { domain: 'Movement', icon: '🤸', name: 'Move with me', together: true },
  magic_paint: { domain: 'Creativity', icon: '🖌️', name: 'Magic paint' },
  trace: { domain: 'Pre-writing', icon: '✏️', name: 'Finger trace' },
  music_play: { domain: 'Music', icon: '🎵', name: 'Little band' },
  clap_along: { domain: 'Music', icon: '👏', name: 'Clap along', together: true },
  story_time: { domain: 'Stories & values', icon: '📖', name: 'Story time', together: true },
};
export { FORMAT_META };

const B = {
  look_listen(ctx) {
    const ids = ctx.theme ? ctx.focus : sample(ctx.rng, reviewPool(ctx.day, ctx.rng), 3);
    return { items: ids.map((id) => ({ id, line: lookLine(ITEMS[id]) })) };
  },
  look_shapes(ctx) {
    const shapes = shapesFor(ctx.day);
    const lines = { circle: 'This is a circle. Round and round, like a ball!', square: 'This is a square. Four sides, like a window!', triangle: 'This is a triangle. One, two, three points, like a slice of pizza!' };
    return { shapes: shapes.map((s) => ({ s, line: lines[s], col: pick(ctx.rng, coloursFor(ctx.day)) })) };
  },
  tap_find(ctx) {
    const pool = ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng);
    const targets = ctx.theme ? ctx.focus : sample(ctx.rng, pool, 3);
    const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: targets.slice(0, 3).map((t) => ({ target: t, options: shuffle(ctx.rng, [t, ...distractors(ctx.rng, t, pool.length > 3 ? pool : STARTER, n - 1)]) })) };
  },
  tap_colour(ctx) {
    const cols = coloursFor(ctx.day); const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: sample(ctx.rng, cols, 3).map((c) => ({ target: c, options: shuffle(ctx.rng, [c, ...sample(ctx.rng, cols.filter((x) => x !== c), n - 1)]) })) };
  },
  tap_shape(ctx) {
    const sh = shapesFor(ctx.day); const cols = coloursFor(ctx.day);
    return { rounds: [0, 1, 2].map(() => { const t = pick(ctx.rng, sh); return { target: t, options: shuffle(ctx.rng, sh.slice(0, Math.min(sh.length, ctx.stage === 1 ? 2 : 3)).includes(t) ? sh.slice(0, Math.min(sh.length, ctx.stage === 1 ? 2 : 3)) : [t, ...sh.filter((x) => x !== t).slice(0, 1)]).map((s) => ({ s, col: pick(ctx.rng, cols) })) }; }) };
  },
  sound_guess(ctx) {
    const pool = (ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng)).filter((id) => ITEMS[id].says && ITEMS[id].cat !== 'music');
    const p = pool.length >= 3 ? pool : ['cow', 'dog', 'duck', 'cat', 'car', 'train'];
    const targets = ctx.theme ? ctx.focus.filter((id) => ITEMS[id].says && ITEMS[id].cat !== 'music') : [];
    while (targets.length < 3) { const t = pick(ctx.rng, p); if (!targets.includes(t)) targets.push(t); }
    const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: targets.slice(0, 3).map((t) => ({ target: t, options: shuffle(ctx.rng, [t, ...distractors(ctx.rng, t, p, n - 1)]) })) };
  },
  bubble_pop(ctx) {
    const cols = coloursFor(ctx.day); const target = pick(ctx.rng, cols);
    return { target, others: sample(ctx.rng, cols.filter((c) => c !== target && c !== 'white'), ctx.stage === 1 ? 1 : 2), goal: ctx.stage === 1 ? 5 : 7 };
  },
  which_basket(ctx) {
    if (ctx.stage >= 2 && ctx.rng() < 0.5) {
      const pairs = [['animal', 'food', '🐾 Animals', '🍽️ Food'], ['vehicle', 'animal', '🚗 Things that go', '🐾 Animals'], ['food', 'home', '🍽️ Food', '🧸 Toys & things']];
      const [a, b, la, lb] = pick(ctx.rng, pairs);
      const pa = Object.values(ITEMS).filter((x) => x.cat === a).map((x) => x.id); const pb = Object.values(ITEMS).filter((x) => x.cat === b).map((x) => x.id);
      const items = shuffle(ctx.rng, [...sample(ctx.rng, pa, 2), ...sample(ctx.rng, pb, 2)]);
      return { mode: 'cat', baskets: [{ key: a, label: la }, { key: b, label: lb }], items: items.map((id) => ({ id, key: ITEMS[id].cat })) };
    }
    const cols = coloursFor(ctx.day).filter((c) => c !== 'white');
    let [c1, c2] = sample(ctx.rng, cols, 2);
    const has = (c) => Object.values(ITEMS).filter((x) => x.col === c && x.cat !== 'body' && x.cat !== 'family').map((x) => x.id);
    if (has(c1).length < 2 || has(c2).length < 2) { c1 = 'red'; c2 = 'yellow'; }
    const items = shuffle(ctx.rng, [...sample(ctx.rng, has(c1), 2), ...sample(ctx.rng, has(c2), 2)]);
    return { mode: 'colour', baskets: [{ key: c1, label: COLOURS[c1].n }, { key: c2, label: COLOURS[c2].n }], items: items.map((id) => ({ id, key: ITEMS[id].col })) };
  },
  shadow_match(ctx) {
    const pool = ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng);
    const targets = ctx.theme ? ctx.focus : sample(ctx.rng, pool, 3); const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: targets.slice(0, 3).map((t) => ({ target: t, options: shuffle(ctx.rng, [t, ...distractors(ctx.rng, t, pool, n - 1)]) })) };
  },
  count_tap(ctx) {
    const pool = ctx.theme ? ctx.focus : reviewPool(ctx.day, ctx.rng);
    const max = maxCount(ctx.day);
    const rounds = [];
    for (let i = 0; i < (ctx.stage === 3 ? 3 : 2); i++) rounds.push({ id: pick(ctx.rng, pool), count: Math.max(1, Math.min(max, 1 + Math.floor(ctx.rng() * max) + (i === 0 && max > 2 ? 1 : 0))) });
    return { rounds };
  },
  big_small(ctx) {
    const pool = ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng);
    return { rounds: sample(ctx.rng, pool, 3).map((id, i) => ({ id, ask: i % 2 === 0 ? 'big' : 'small', bigLeft: ctx.rng() < 0.5 })) };
  },
  peekaboo(ctx) {
    const okCat = (id) => ITEMS[id] && ['animal', 'home', 'food', 'vehicle'].includes(ITEMS[id].cat);
    const themed = ctx.theme ? ctx.focus.filter(okCat) : [];
    const pool = themed.length >= 2 ? themed : ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool.filter(okCat) : reviewPool(ctx.day, ctx.rng, (x) => ['animal', 'home', 'food'].includes(x.cat));
    return { rounds: sample(ctx.rng, pool, 2).map((id) => ({ id, cups: ctx.stage === 1 ? 2 : 3, swap: ctx.stage === 3, at: Math.floor(ctx.rng() * (ctx.stage === 1 ? 2 : 3)) })) };
  },
  match_pairs(ctx) {
    const pool = ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng);
    const ids = ctx.theme ? [...ctx.focus] : sample(ctx.rng, pool, 3);
    const pairs = ctx.stage === 3 ? 3 : 2;
    const chosen = ids.slice(0, pairs);
    return { cards: shuffle(ctx.rng, [...chosen, ...chosen]) };
  },
  puzzle(ctx) {
    const pool = ctx.theme ? MONTHS[monthOf(ctx.day) - 1].pool : reviewPool(ctx.day, ctx.rng);
    const targets = ctx.theme ? ctx.focus.slice(0, 2) : sample(ctx.rng, pool, 2); const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: targets.map((t) => ({ target: t, options: shuffle(ctx.rng, [t, ...distractors(ctx.rng, t, pool, n - 1)]) })) };
  },
  opposites_tap(ctx) {
    const m = monthOf(ctx.day); const ok = OPPOSITES.filter((o) => o.from <= m);
    const chosen = sample(ctx.rng, ok, Math.min(2, ok.length));
    return { rounds: chosen.flatMap((o) => [{ q: o.q, a: o.a, b: o.b, line: o.la, flip: ctx.rng() < 0.5 }, { q: o.bq, a: o.b, b: o.a, line: o.lb, flip: ctx.rng() < 0.5 }]).slice(0, 3) };
  },
  what_is_it_for(ctx) {
    const n = optionsFor(ctx.stage, ctx.rng);
    return { rounds: sample(ctx.rng, USES, 3).map((u) => ({ q: u.q, a: u.a, line: u.line, options: shuffle(ctx.rng, [u.a, ...sample(ctx.rng, u.d, n - 1)]) })) };
  },
  what_next(ctx) {
    return { rounds: sample(ctx.rng, ROUTINES, 2).map((r) => ({ first: r.first, next: r.next, line: r.line, options: shuffle(ctx.rng, [r.next, r.d[0]]) })) };
  },
  feelings_face(ctx) {
    const f = feelingsFor(ctx.day); const show = ctx.theme ? sample(ctx.rng, f, Math.min(2, f.length)) : [pick(ctx.rng, f)];
    return { faces: show, quiz: { target: show[0], options: shuffle(ctx.rng, [show[0], pick(ctx.rng, f.filter((x) => x !== show[0]))]) } };
  },
  body_touch(ctx) {
    const pool = MONTHS[0].pool; const ids = ctx.theme ? ctx.focus : sample(ctx.rng, pool, 3);
    return { items: ids.map((id) => ({ id, line: ITEMS[id].touch })) , turn: ctx.rng() < 0.5 };
  },
  move_with_me(ctx) {
    const m = monthOf(ctx.day); let pool = ACTIONS;
    if (ctx.theme && (m === 4 || m === 9)) pool = ACTIONS.filter((a) => MONTHS[m - 1].pool.includes(a[0])).concat(ACTIONS.slice(0, 3));
    return { moves: sample(ctx.rng, pool, 3).map(([id, cue, chant]) => ({ id, cue, chant })), secs: ctx.stage === 1 ? 6 : 8 };
  },
  magic_paint(ctx) {
    const pic = pick(ctx.rng, monthOf(ctx.day) === 6 ? ['house', 'balloons', 'icecream', 'boat'] : PAINT_PICTURES);
    return { pic, palette: sample(ctx.rng, coloursFor(ctx.day).filter((c) => c !== 'white'), ctx.stage === 1 ? 3 : 4) };
  },
  trace(ctx) {
    const ok = ctx.stage === 3 ? TRACES : TRACES.filter((t) => t.id !== 'circle');
    return { paths: sample(ctx.rng, ok, 2) };
  },
  music_play(ctx) {
    const inst = ['drum', 'bell', 'piano', 'trumpet', 'guitar'];
    const shown = sample(ctx.rng, inst, ctx.stage === 1 ? 3 : 4);
    return { instruments: shown, asks: sample(ctx.rng, shown, 3) };
  },
  clap_along(ctx) { return { rhyme: pick(ctx.rng, RHYMES), claps: 8 }; },
  story_time(ctx) {
    const m = monthOf(ctx.day);
    const tagFor = { 1: 'body', 2: 'family', 3: 'nature', 4: 'animal', 5: 'food', 6: 'home', 7: 'values', 8: 'nature', 9: 'animal', 10: 'feelings', 11: 'values', 12: 'habits' }[m];
    const fit = STORIES.filter((s) => s.tags.includes(tagFor));
    const s = (ctx.theme && fit.length && ctx.rng() < 0.75) ? pick(ctx.rng, fit) : STORIES[(ctx.day * 7 + 3) % STORIES.length];
    return { story: s };
  },
};

function lookLine(it) {
  if (!it) return '';
  if (it.cat === 'animal') return `This is ${it.a} ${it.n}. The ${it.n} says, ${it.says}!`;
  if (it.cat === 'vehicle') return `This is ${it.a} ${it.n}. ${cap(it.says)}!`;
  if (it.cat === 'music') return `This is ${it.a} ${it.n}. ${cap(it.says)}!`;
  if (it.cat === 'body') return `These are your ${it.n}. ${it.touch}!`.replace('These are your nose', 'This is your nose').replace('These are your mouth', 'This is your mouth').replace('These are your tongue', 'This is your tongue');
  if (it.cat === 'family') return `This is ${it.n === 'family' ? 'a family' : it.n}. ${familyLine(it.id)}`;
  if (it.cat === 'feeling') return `This face is ${it.n}. ${it.line}`;
  if (it.cat === 'food') return `${cap(it.a === 'some' ? '' : it.a + ' ')}${it.n}${it.col ? `. ${cap(it.n)} ${['grapes', 'blueberries'].includes(it.id) ? 'are' : 'is'} ${COLOURS[it.col] ? COLOURS[it.col].n : ''}` : ''}. Yum!`.replace(/^\s+/, '');
  if (it.col && COLOURS[it.col]) return `This is ${it.a === 'the' ? 'the' : it.a} ${it.n}. It is ${COLOURS[it.col].n}!`;
  return `This is ${it.a} ${it.n}!`;
}
function familyLine(id) { return { mum: 'Mummy gives big hugs.', dad: 'Daddy reads stories.', baby: 'The baby is little. Waa waa!', grandma: 'Grandma tells stories.', grandpa: 'Grandpa loves to play.', brother: 'A brother is family.', sister: 'A sister is family.', family: 'We love our family!' }[id] || ''; }
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

// ---------- Together cards (parent inclusion) ----------
const TOGETHER = {
  body: [['Play "Simon says" with body parts: touch your nose, your toes, your ears!', 'Naming body parts out loud builds early vocabulary.'], ['During bath time, wash and name each body part together.', 'Everyday routines are the best language lessons.']],
  family: [['Look at family photos together and name everyone you see.', 'Talking about family builds belonging and new words.'], ['Ask your child to help you set the table: one spoon for each person.', 'Little jobs build confidence and early counting.']],
  colour: [['Go on a colour hunt: find three {col} things around the house.', 'Pointing and naming links words to the real world.'], ['At your next meal, name the colours on the plate together.', 'Repeating colour words in new places helps them stick.']],
  animal: [['Take turns making animal sounds. Can you guess each other’s animal?', 'Back-and-forth turns are how toddlers learn to talk.'], ['Find a picture book with animals and point to the {item}.', 'Shared reading is one of the strongest early-learning habits.']],
  food: [['Let your child hold and smell a fruit. Is it smooth? Bumpy?', 'Touch, smell and taste give words real meaning.'], ['Count the pieces on the plate together: one, two, three!', 'Counting real things comes before counting numbers.']],
  shape: [['Find something round, like a plate, and something square, like a book.', 'Spotting shapes around the home builds early maths thinking.'], ['Stack cups or blocks together. Which tower is bigger?', 'Building and comparing sizes grows spatial skills.']],
  vehicle: [['Look out of the window. Can you spot a car, a bus or a bike?', 'Connecting screen learning to real life is key at this age.'], ['Make a car from a box or pillow and go "beep beep" together.', 'Pretend play builds imagination and language.']],
  nature: [['Step outside together. Is it sunny or cloudy today?', 'Talking about the weather builds observation skills.'], ['Collect two leaves outside. Which one is bigger?', 'Comparing real objects builds thinking skills.']],
  feelings: [['Make faces in a mirror together: happy, sad, surprised!', 'Naming feelings helps toddlers handle big emotions.'], ['Tell your child about something that made you happy today.', 'When you share feelings, your child learns to share theirs.']],
  music: [['Make a drum from a pot and a spoon. Play loud, then soft.', 'Rhythm play supports language and listening.'], ['Sing your child’s favourite song and clap along together.', 'Songs help little ones remember new words.']],
  habits: [['Let your child choose the toothbrush or the cup for tonight’s routine.', 'Small choices build independence.'], ['Do one routine step together and talk about it: first shoes, then outside!', 'Words like first and then build early thinking.']],
  values: [['Give a gentle hug and say one kind thing to each other.', 'Kindness is learned by seeing and feeling it.'], ['Practise "please" and "thank you" while sharing a snack.', 'Polite words are best learned through everyday play.']],
};
const THEME_TOGETHER = ['body', 'family', 'colour', 'animal', 'food', 'shape', 'vehicle', 'nature', 'animal', 'feelings', 'music', 'habits'];

// ---------- Year plan: which formats on which day ----------
const GENERAL = ['tap_find', 'bubble_pop', 'which_basket', 'count_tap', 'peekaboo', 'match_pairs', 'puzzle', 'shadow_match', 'big_small', 'opposites_tap', 'what_is_it_for', 'what_next', 'feelings_face', 'body_touch', 'move_with_me', 'magic_paint', 'trace', 'music_play', 'clap_along', 'tap_colour', 'tap_shape', 'sound_guess'];
let PLAN = null;
function planYear() {
  const plan = []; const recent = [];
  for (let day = 1; day <= 365; day++) {
    const rng = rngFor(day * 7919 + 101);
    const m = monthOf(day); const stage = stageOf(day); const dow = ((day - 1) % 7) + 1;
    const count = stage === 1 ? 3 : stage === 2 ? (day % 2 ? 3 : 4) : 4;
    let formats = [];
    if (dow === 7) {
      formats = ['story_time', 'tap_find', pick(rng, ['bubble_pop', 'music_play', 'move_with_me', 'magic_paint'])];
      if (count === 4) formats.push(pick(rng, ['match_pairs', 'peekaboo', 'shadow_match']));
    } else {
      const theme = MONTHS[m - 1].formats[(dow - 1) % 6];
      formats.push(theme);
      const avoid = new Set([...formats, ...recent.flat()]);
      let cands = shuffle(rng, GENERAL.filter((f) => !avoid.has(f) && eligible(f, day)));
      // most days include an extra together activity
      if (!formats.some((f) => FORMAT_META[f].together) && rng() < 0.6) {
        const tg = cands.find((f) => FORMAT_META[f].together); if (tg) formats.push(tg);
      }
      const doms = new Set(formats.map((f) => FORMAT_META[f].domain));
      for (const f of cands) { if (formats.length >= count) break; if (formats.includes(f) || doms.has(FORMAT_META[f].domain)) continue; formats.push(f); doms.add(FORMAT_META[f].domain); }
      for (const f of shuffle(rng, GENERAL)) { if (formats.length >= count) break; if (!formats.includes(f) && eligible(f, day)) formats.push(f); }
    }
    plan.push(formats); recent.push(formats.slice(1)); if (recent.length > 2) recent.shift();
  }
  return plan;
}
function eligible(f, day) {
  const st = stageOf(day);
  if (f === 'which_basket' && monthOf(day) < 3) return false;
  if (f === 'tap_shape' && monthOf(day) < 2) return false;
  if (f === 'clap_along' && st === 1 && monthOf(day) < 2) return false;
  if (f === 'opposites_tap' && monthOf(day) < 2) return false;
  return true;
}

// ---------- Build a chapter ----------
export function buildChapter(day) {
  if (!PLAN) PLAN = planYear();
  const rng = rngFor(day * 104729 + 7);
  const m = monthOf(day); const stage = stageOf(day); const dow = ((day - 1) % 7) + 1;
  const focus = weekSet(day);
  const formats = PLAN[day - 1];
  const steps = formats.map((f, i) => {
    const ctx = { day, stage, rng, theme: dow === 7 ? i <= 1 : i === 0, focus };
    if (dow === 7 && f === 'tap_find') { ctx.theme = true; }
    const data = B[f](ctx);
    return { type: f, ...FORMAT_META[f], data };
  });
  const FMT_TOGETHER = { bubble_pop: 'colour', tap_colour: 'colour', magic_paint: 'colour', which_basket: 'colour', tap_shape: 'shape', big_small: 'shape', look_shapes: 'shape', sound_guess: 'animal', shadow_match: 'animal', match_pairs: 'animal', peekaboo: 'animal', feelings_face: 'feelings', story_time: 'values', music_play: 'music', clap_along: 'music', what_next: 'habits', what_is_it_for: 'habits', move_with_me: 'body', body_touch: 'body', count_tap: 'food', puzzle: 'food', opposites_tap: 'nature', trace: 'vehicle', tap_find: THEME_TOGETHER[m - 1], look_listen: THEME_TOGETHER[m - 1] };
  const tKey = dow % 2 === 0 ? THEME_TOGETHER[m - 1] : (FMT_TOGETHER[(steps[1] || steps[0]).type] || THEME_TOGETHER[m - 1]);
  const [tText, tTip] = pick(rng, TOGETHER[tKey]);
  const col = pick(rng, coloursFor(day));
  const together = { text: tText.replace('{col}', COLOURS[col].n).replace('{item}', ITEMS[focus[0]] ? ITEMS[focus[0]].n : 'cat'), tip: tTip };
  return { day, month: m, monthName: MONTHS[m - 1].n, monthEmoji: MONTHS[m - 1].e, stage, week: Math.ceil(day / 7), dow, title: chapterTitle(day, steps, focus), focus, steps, together, review: dow === 7 };
}

function chapterTitle(day, steps, focus) {
  const dow = ((day - 1) % 7) + 1;
  if (dow === 7) return 'Story & review day';
  const first = steps[0]; const it = ITEMS[focus[0]];
  switch (first.type) {
    case 'look_listen': return !it ? 'Look & listen' : it.cat === 'body' ? `My ${it.n}` : it.cat === 'family' ? `Meet ${it.n === 'family' ? 'the family' : it.n}` : it.cat === 'feeling' ? `Feeling ${it.n}` : `Hello, ${it.n}!`;
    case 'look_shapes': return 'Meet the shapes';
    case 'sound_guess': return it && it.says ? `${cap(it.says.split(' ')[0])}! Who’s that?` : 'Who says that?';
    case 'bubble_pop': return `Pop the ${COLOURS[first.data.target].n} bubbles`;
    case 'which_basket': return 'Sorting fun';
    case 'magic_paint': return 'Magic painting';
    case 'body_touch': return it ? `My ${it.n}` : 'My body';
    case 'move_with_me': return 'Wiggle and move';
    case 'feelings_face': return 'How do I feel?';
    case 'trace': return 'Little lines';
    case 'what_is_it_for': return 'What is it for?';
    case 'peekaboo': return 'Peekaboo!';
    case 'story_time': return first.data.story.title;
    case 'puzzle': return 'Picture puzzles';
    case 'count_tap': return 'Count with me';
    case 'tap_colour': return 'Colour hunt';
    case 'tap_shape': return 'Shape hunt';
    case 'big_small': return 'Big and small';
    case 'shadow_match': return 'Shadow friends';
    case 'match_pairs': return 'Find the pairs';
    case 'opposites_tap': return 'Hot and cold';
    case 'what_next': return 'What comes next?';
    case 'music_play': return 'My little band';
    case 'clap_along': return 'Clap along';
    default: return FORMAT_META[first.type].name;
  }
}

export function chapterSummary(day) {
  const c = buildChapter(day);
  return { day, title: c.title, icons: c.steps.map((s) => s.icon), month: c.month };
}
