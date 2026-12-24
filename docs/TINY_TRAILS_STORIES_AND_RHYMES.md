# Tiny Trails: Stories and Rhymes library (v1)

For the new **Stories and Rhymes** section. Written for ages 2 to 3. Every item has a value or learning goal, the text, scene-by-scene animation notes, actions for the child, one question at the end, and a line for parents.

**What's inside:**
- **Part A: 15 traditional nursery rhymes.** All are long out of copyright (first published before 1929), so the words and the traditional tunes are free to use.
- **Part B: 8 new rhymes written for Tiny Trails.** These are original to the app and are your content to use.
- **Part C: 10 classic fables and folk tales,** retold in new, simple words for 2-year-olds. Scary parts have been softened: no eating, no hurting, no drowning.
- **Part D: 6 new stories written for Tiny Trails,** starring the forest buddies.
- **Part E: whether to make the animated videos here or with Claude Code,** and where to store them.

**A note on "Johnny Johnny Yes Papa":** I've left its words out. Its origin and date are unclear, so I can't confirm it's free to use. In its place, Part B has an original rhyme with the same idea (being honest about eating sugar), "The Sugar Secret". Check the rhyme's status before adding it yourself.

---

## How each item is built

| Field | Meaning |
|---|---|
| **ID** | Stable id for the app and the storage path (for example `rhyme-twinkle`) |
| **Value** | The value or learning goal, shown to parents |
| **Length** | Target video length |
| **Text** | What is sung, chanted or read |
| **Scenes** | One line per scene for the animation. Each scene lasts about 4 to 8 seconds |
| **Do it together** | Actions the child copies (clapping, pointing, moving) |
| **Ask** | One picture question at the end. The child taps the answer and gets a toffee |
| **For parents** | One plain sentence on why it helps |

**Rules for all videos:**
- portrait **720 × 1280**
- **60 to 120 seconds**
- flat, rounded art in the Tiny Trails style; no emoji, nothing scary
- the words **light up as they are sung or read** (karaoke style)
- the child's buddy appears at the start and the end
- soft music that never drowns out the voice

---

# Part A: Traditional rhymes (free to use)

### A1. Twinkle, Twinkle, Little Star
- **ID:** `rhyme-twinkle` · **Value:** wonder and curiosity about the sky · **Length:** 70 s · **Tune:** the traditional tune
- **Text:**
  > Twinkle, twinkle, little star,
  > How I wonder what you are!
  > Up above the world so high,
  > Like a diamond in the sky.
  > Twinkle, twinkle, little star,
  > How I wonder what you are!
- **Scenes:**
  1. Night forest; the buddy looks up.
  2. One star blinks and smiles.
  3. The camera rises above the treetops.
  4. The star turns into a sparkling diamond shape.
  5. Many stars twinkle together.
  6. The buddy waves goodnight to the star.
- **Do it together:** open and close your hands to make twinkles; point up high.
- **Ask:** "Where is the star?" (sky / tree) → sky.
- **For parents:** A gentle song that brings in the words *up*, *high* and *diamond*, and a calm way to wind down at bedtime.

### A2. Baa, Baa, Black Sheep
- **ID:** `rhyme-baa-baa` · **Value:** sharing · **Length:** 60 s · **Tune:** traditional
- **Text:**
  > Baa, baa, black sheep, have you any wool?
  > Yes sir, yes sir, three bags full.
  > One for the master, and one for the dame,
  > And one for the little boy who lives down the lane.
- **Scenes:**
  1. A farm and a fluffy black sheep.
  2. Three bags of wool appear one by one, counted 1, 2, 3.
  3. The sheep gives one bag to a farmer, one to a lady, and one to a small boy.
  4. Everyone smiles and waves.
- **Do it together:** count three fingers; pretend to hand a bag to someone.
- **Ask:** "How many bags?" (2 / 3) → 3.
- **For parents:** Practises counting to 3 and shows sharing: the sheep gives a bag to everyone.

### A3. Humpty Dumpty
- **ID:** `rhyme-humpty` · **Value:** being careful when climbing · **Length:** 55 s · **Tune:** traditional
- **Text:**
  > Humpty Dumpty sat on a wall,
  > Humpty Dumpty had a great fall.
  > All the king's horses and all the king's men
  > Couldn't put Humpty together again.
- **Scenes (gentle version):**
  1. A smiling egg sits on a low garden wall.
  2. He wobbles and tumbles softly into a pile of leaves. No cracks shown.
  3. Toy horses and soldiers rush in to help.
  4. At the end, the buddy helps Humpty sit safely on the ground, and both laugh.
- **Do it together:** sit, wobble side to side, then roll gently.
- **Ask:** "Where should we sit safely?" (on the ground / on a high wall) → on the ground.
- **For parents:** A chance to talk about climbing safely. The ending is kept happy so it isn't upsetting.

### A4. Jack and Jill
- **ID:** `rhyme-jack-jill` · **Value:** helping each other · **Length:** 55 s · **Tune:** traditional
- **Text:**
  > Jack and Jill went up the hill
  > To fetch a pail of water;
  > Jack fell down and broke his crown,
  > And Jill came tumbling after.
- **Scenes (gentle version):**
  1. Two children walk up a green hill holding a bucket.
  2. They fill it at a well.
  3. Both slip and roll softly down the grass. "Broke his crown" is shown as his paper crown falling off.
  4. They help each other up and laugh.
- **Do it together:** walk on the spot "up the hill", then sit down "tumbling".
- **Ask:** "Did they go UP or DOWN the hill first?" → up.
- **For parents:** Teaches *up* and *down* and shows friends helping each other.

### A5. Hickory Dickory Dock
- **ID:** `rhyme-hickory` · **Value:** counting and time · **Length:** 50 s · **Tune:** traditional
- **Text:**
  > Hickory, dickory, dock,
  > The mouse ran up the clock;
  > The clock struck one,
  > The mouse ran down,
  > Hickory, dickory, dock.
- **Scenes:**
  1. A tall grandfather clock in a cosy room.
  2. A tiny mouse climbs up.
  3. The clock goes BONG and the number 1 glows.
  4. The mouse slides down and waves.
- **Do it together:** run your fingers up your arm, clap once on "one", run them down.
- **Ask:** "Did the mouse go UP or DOWN the clock first?" → up.
- **For parents:** Teaches *up*, *down* and the number one, with a funny surprise.

### A6. Mary Had a Little Lamb
- **ID:** `rhyme-mary-lamb` · **Value:** caring for animals, friendship · **Length:** 60 s · **Tune:** traditional
- **Text:**
  > Mary had a little lamb,
  > Its fleece was white as snow;
  > And everywhere that Mary went,
  > The lamb was sure to go.
- **Scenes:**
  1. A girl and a fluffy white lamb in a meadow.
  2. The girl walks and the lamb follows.
  3. She hops and the lamb hops; she skips and the lamb skips.
  4. They hug.
- **Do it together:** follow-the-leader: the parent walks and the child follows like the lamb.
- **Ask:** "What colour is the lamb?" (white / black) → white.
- **For parents:** Practises the colour white and shows a loving friendship between a child and an animal.

### A7. One, Two, Buckle My Shoe
- **ID:** `rhyme-buckle-shoe` · **Value:** counting to 10 · **Length:** 70 s · **Tune:** chanted
- **Text:**
  > One, two, buckle my shoe;
  > Three, four, knock at the door;
  > Five, six, pick up sticks;
  > Seven, eight, lay them straight;
  > Nine, ten, a big fat hen.
- **Scenes:** each pair of numbers appears large while a child does the action: buckles a shoe, knocks on a door, picks up sticks, lays them straight. At the end a round, happy hen clucks.
- **Do it together:** do each action and hold up fingers for each number.
- **Ask:** "What comes after nine?" (ten / two) → ten.
- **For parents:** A classic counting chant to 10, with actions that make the numbers stick.

### A8. Row, Row, Row Your Boat
- **ID:** `rhyme-row-boat` · **Value:** teamwork and rhythm · **Length:** 50 s · **Tune:** traditional
- **Text:**
  > Row, row, row your boat,
  > Gently down the stream.
  > Merrily, merrily, merrily, merrily,
  > Life is but a dream.
- **Scenes:**
  1. The buddy and a friend row a little boat down a sparkling river.
  2. Fish jump, and ducks swim beside them.
  3. They wave at the end.
- **Do it together:** sit facing each other, hold hands and rock back and forth.
- **Ask:** "Where is the boat?" (water / sky) → water.
- **For parents:** Rocking together builds rhythm and closeness. Rowing together shows teamwork.

### A9. Pat-a-Cake
- **ID:** `rhyme-pat-a-cake` · **Value:** cooking together, letter B · **Length:** 45 s · **Tune:** chanted
- **Text:**
  > Pat-a-cake, pat-a-cake, baker's man,
  > Bake me a cake as fast as you can;
  > Pat it and prick it and mark it with B,
  > Put it in the oven for baby and me.
- **Scenes:**
  1. A friendly baker and the buddy pat dough.
  2. The buddy draws a big **B** on the cake.
  3. The cake goes in the oven (no fire shown) and comes out puffed up.
  4. They share it.
- **Do it together:** clap hands with your child, then draw a B in the air.
- **Ask:** "Which letter is on the cake?" (B / A) → B.
- **For parents:** Clapping games build coordination, and the rhyme shows the letter B.

### A10. Hot Cross Buns
- **ID:** `rhyme-hot-cross-buns` · **Value:** sharing, counting 1 and 2 · **Length:** 45 s · **Tune:** traditional
- **Text:**
  > Hot cross buns! Hot cross buns!
  > One a penny, two a penny,
  > Hot cross buns!
  > If you have no daughters,
  > Give them to your sons.
  > One a penny, two a penny,
  > Hot cross buns!
- **Scenes:** a market stall with warm buns; a seller counts 1 and 2 and gives buns to children, who share them.
- **Do it together:** hold up 1 finger, then 2.
- **Ask:** "Show me two buns" (tap 2 / tap 1) → 2.
- **For parents:** A short, catchy tune for counting 1 and 2 and for sharing.

### A11. Old MacDonald Had a Farm
- **ID:** `rhyme-old-macdonald` · **Value:** animal names and sounds · **Length:** 100 s · **Tune:** traditional
- **Text (repeat the verse for each animal: cow "moo", duck "quack", sheep "baa", dog "woof"):**
  > Old MacDonald had a farm, E-I-E-I-O!
  > And on that farm he had a cow, E-I-E-I-O!
  > With a moo-moo here, and a moo-moo there,
  > Here a moo, there a moo, everywhere a moo-moo,
  > Old MacDonald had a farm, E-I-E-I-O!
- **Scenes:** a farmer waves; each verse zooms in on one animal making its sound; at the end all four animals sing together.
- **Do it together:** make each animal sound together.
- **Ask:** "Who says moo?" (cow / duck) → cow.
- **For parents:** Teaches animal names and sounds, which are among a toddler's favourite first words.

### A12. Itsy Bitsy Spider
- **ID:** `rhyme-itsy-bitsy` · **Value:** trying again · **Length:** 50 s · **Tune:** traditional
- **Text:**
  > The itsy bitsy spider climbed up the water spout.
  > Down came the rain and washed the spider out.
  > Out came the sun and dried up all the rain,
  > And the itsy bitsy spider climbed up the spout again.
- **Scenes:** a tiny smiling spider with big eyes (cute, not creepy) climbs a pipe; rain slides it gently down; the sun comes out; it climbs again and cheers.
- **Do it together:** the classic finger-climbing action; wiggle your fingers for rain; make a big circle for the sun.
- **Ask:** "What dried the rain?" (sun / moon) → sun.
- **For parents:** The spider never gives up, which is a lovely first lesson in trying again.

### A13. This Little Piggy
- **ID:** `rhyme-little-piggy` · **Value:** body words, counting to 5 · **Length:** 40 s · **Tune:** chanted
- **Text:**
  > This little piggy went to market,
  > This little piggy stayed home,
  > This little piggy had roast beef,
  > This little piggy had none,
  > And this little piggy cried "Wee, wee, wee!" all the way home.
- **Scenes:** five little pigs, each matching a toe on a big friendly foot; the last one runs home laughing. (For families who prefer it, the voice can say "had a yummy treat" in place of "roast beef". Keep this as a content option.)
- **Do it together:** wiggle each of your child's toes, then tickle!
- **Ask:** "How many piggies?" (5 / 2) → 5.
- **For parents:** A tickle rhyme that counts to 5 and names toes, with lots of giggles.

### A14. Hey Diddle Diddle
- **ID:** `rhyme-hey-diddle` · **Value:** imagination and silly fun · **Length:** 45 s · **Tune:** traditional
- **Text:**
  > Hey diddle diddle, the cat and the fiddle,
  > The cow jumped over the moon;
  > The little dog laughed to see such sport,
  > And the dish ran away with the spoon.
- **Scenes:** a cat plays a fiddle; a cow leaps over a smiling moon; a puppy giggles; a plate and a spoon run off holding hands.
- **Do it together:** jump "over the moon" (a cushion); laugh like the little dog.
- **Ask:** "Who jumped over the moon?" (cow / cat) → cow.
- **For parents:** Silly rhymes build imagination and a love of words.

### A15. Little Bo-Peep
- **ID:** `rhyme-bo-peep` · **Value:** patience; things come back · **Length:** 50 s · **Tune:** traditional
- **Text:**
  > Little Bo-Peep has lost her sheep,
  > And doesn't know where to find them;
  > Leave them alone, and they'll come home,
  > Wagging their tails behind them.
- **Scenes:** a shepherd girl looks around and sheep peek from behind bushes (a game of find them); at the end they trot home wagging their tails.
- **Do it together:** play peekaboo; count the sheep as they come home.
- **Ask:** "Where were the sheep hiding?" (behind the bush / in the sky) → behind the bush.
- **For parents:** Practises the position word *behind* and shows that waiting patiently can work.

---

# Part B: New rhymes written for Tiny Trails

Suggested tunes are simple, made-up melodies (tunes can be composed freely; don't reuse modern pop tunes).

### B1. The Sugar Secret (honesty)
- **ID:** `rhyme-sugar-secret` · **Value:** telling the truth · **Length:** 55 s
- **Text:**
  > Little Pip, little Pip, what's that on your nose?
  > Sticky, sticky sugar, from your head to toes!
  > Did you eat the sugar? Tell me, tell me true.
  > "Yes, I did, I'm sorry!" Thank you, that's brave of you!
  > Telling truth is easy, telling truth is kind,
  > A happy heart, a happy smile, and peace inside your mind.
- **Scenes:** Pip (the buddy) with sugar on its nose; Mama Bear points; Pip looks down shyly, then says sorry; they hug; hearts float up.
- **Do it together:** point to your nose and toes; put your hand on your heart for "telling truth".
- **Ask:** "What did Pip do?" (told the truth / hid) → told the truth.
- **For parents:** Shows that telling the truth, even after a mistake, gets a hug and not a scolding.

### B2. Share With Me (sharing)
- **ID:** `rhyme-share-with-me` · **Value:** sharing · **Length:** 45 s
- **Text:**
  > I have one, and you have none,
  > Let's share it, now we both have fun!
  > One for you and one for me,
  > Sharing makes us happy, see?
- **Scenes:** two buddies, one holding two apples; she gives one away; both munch and smile.
- **Do it together:** hand a toy back and forth: "one for you, one for me".
- **Ask:** "How many apples does each friend have?" (1 / 2) → 1.
- **For parents:** A simple rhyme that turns sharing into a game.

### B3. Magic Words (manners)
- **ID:** `rhyme-magic-words` · **Value:** please, thank you, sorry · **Length:** 50 s
- **Text:**
  > Please is a magic word, open up the door,
  > Thank you is a magic word, it makes us smile some more,
  > Sorry is a magic word when someone's feeling sad,
  > Three little magic words to make our friends feel glad!
- **Scenes:** a magic door opens on "please"; flowers bloom on "thank you"; a sad bunny smiles on "sorry".
- **Do it together:** wave a pretend magic wand for each word.
- **Ask:** "What do we say when someone gives us a gift?" (thank you / sorry) → thank you.
- **For parents:** Makes polite words feel special and fun to use.

### B4. Brush, Brush, Brush (healthy habit)
- **ID:** `rhyme-brush-teeth` · **Value:** brushing teeth · **Length:** 60 s
- **Text:**
  > Brush, brush, brush your teeth, up and down and round,
  > Brush the top and brush the bottom, hear the brushing sound!
  > Scrub away the sugar bugs, shiny, clean and white,
  > Brush them in the morning and again before the night!
- **Scenes:** the buddy brushes in front of a mirror; tiny cartoon "sugar bugs" (cute, not gross) wave bye-bye; the teeth sparkle.
- **Do it together:** pretend-brush together, or play it while really brushing.
- **Ask:** "When do we brush?" (morning and night / never) → morning and night.
- **For parents:** Turns brushing into a song your child can look forward to.

### B5. Tidy-Up Time (responsibility)
- **ID:** `rhyme-tidy-up` · **Value:** tidying up · **Length:** 45 s
- **Text:**
  > Tidy up, tidy up, toys go in the box,
  > Blocks and balls and teddy bears and all our little socks!
  > Tidy up, tidy up, everything in its place,
  > Now our room is happy, look at its smiling face!
- **Scenes:** toys hop into a basket one by one; the room smiles with a face on the window.
- **Do it together:** play it at real tidy-up time.
- **Ask:** "Where do toys go?" (in the box / on the floor) → in the box.
- **For parents:** A tidy-up song makes the chore a game, a trick used in nurseries everywhere.

### B6. Thank You for My Food (gratitude)
- **ID:** `rhyme-thank-you-food` · **Value:** gratitude · **Length:** 40 s
- **Text:**
  > Thank you, sun, for helping the grain,
  > Thank you, clouds, for giving us rain,
  > Thank you, farmers, for all you do,
  > Thank you, Mama, I love you too!
- **Scenes:** the sun over wheat fields, rain clouds, a farmer waving, then a family meal with roti and rice.
- **Do it together:** say it before a meal and fold your hands.
- **Ask:** "Who grows our food?" (farmer / car) → farmer.
- **For parents:** A short thank-you rhyme for mealtimes that shows where food comes from.

### B7. I Can Be Brave (courage)
- **ID:** `rhyme-i-can-be-brave` · **Value:** courage · **Length:** 45 s
- **Text:**
  > When the night is dark and I feel small,
  > I take a big breath, I stand up tall,
  > I hold my teddy, I count one, two, three,
  > I can be brave, brave little me!
- **Scenes:** a cosy dark room with a nightlight; the buddy takes a big balloon breath, stands tall, hugs a teddy and counts; the stars smile.
- **Do it together:** take a big balloon breath together and stand tall.
- **Ask:** "What helps us feel brave?" (a big breath / shouting) → a big breath.
- **For parents:** Gives your child a simple calming routine for scary moments.

### B8. Five Little Fireflies (counting backwards)
- **ID:** `rhyme-five-fireflies` · **Value:** counting down from 5 · **Length:** 60 s
- **Text:**
  > Five little fireflies, glowing in the night,
  > One flew home to sleep, goodnight, little light!
  > Four little fireflies… (continue down to one)
  > No little fireflies, the forest goes to sleep,
  > Close your eyes, little one, the night is calm and deep.
- **Scenes:** five glowing fireflies over a pond; each one waves and flies to a cosy leaf bed; at the end the forest is calm and starry.
- **Do it together:** hold up 5 fingers and fold one down each verse.
- **Ask:** "How many fireflies at the start?" (5 / 3) → 5.
- **For parents:** A calm bedtime song that practises counting backwards from 5.

---

# Part C: Classic fables and folk tales, retold for 2-year-olds

Each story has 6 to 8 scenes, 1 or 2 short sentences each, and runs 90 to 120 seconds. These are new retellings in simple words of very old public-domain tales (Aesop, Panchatantra, Jataka).

### C1. The Lion and the Little Mouse (kindness)
- **ID:** `story-lion-mouse` · **Value:** kindness comes back; small friends can help too
- **Scenes:**
  1. "A big lion was sleeping under a tree." A sleepy lion snores softly.
  2. "A little mouse ran over his paw. The lion woke up!" The lion is surprised; the mouse jumps.
  3. "'Please let me go,' said the mouse. 'One day I will help you.'" The lion laughs kindly and lets her go.
  4. "One day, the lion got stuck in a big net." The lion is tangled and looks worried (not hurt).
  5. "The little mouse heard him. She ran, ran, ran!"
  6. "Nibble, nibble! She chewed the net." The rope snaps.
  7. "The lion was free! 'Thank you, little friend!'" They hug.
- **Ask:** "Who helped the lion?" (mouse / elephant) → mouse.
- **For parents:** Even the smallest friend can help. Kindness comes back to us.

### C2. The Tortoise and the Hare (keep trying)
- **ID:** `story-tortoise-hare`
- **Scenes:**
  1. "Hare was very fast. Tortoise was very slow."
  2. "'Let's have a race!' said Hare." Animals cheer at a start line.
  3. "Hare zoomed away! Tortoise walked, step by step."
  4. "Hare was far ahead. 'I'll have a little nap,' he said." Hare snoozes under a tree.
  5. "Tortoise kept going, step, step, step."
  6. "Tortoise crossed the finish line! Hare woke up. 'Oh no!'"
  7. "Everyone cheered: 'Slow and steady!'" Hare and Tortoise shake hands.
- **Ask:** "Who won the race?" (tortoise / hare) → tortoise.
- **For parents:** Keep going and don't give up. Trying steadily matters more than being fast.

### C3. The Thirsty Crow (clever thinking)
- **ID:** `story-thirsty-crow`
- **Scenes:**
  1. "It was a hot, hot day. Crow was very thirsty."
  2. "Crow found a pot with a little water at the bottom."
  3. "His beak could not reach. 'Hmm,' thought Crow."
  4. "He saw some small stones."
  5. "Plop! One stone. Plop! Two stones. Plop! Three stones." The water rises with each.
  6. "The water came up, up, up!"
  7. "Crow drank and drank. 'Ahh! Thinking helps!'"
- **Ask:** "What did Crow put in the pot?" (stones / leaves) → stones.
- **For parents:** When something is hard, stop and think. Also counts 1, 2, 3 and practises *up*.

### C4. The Ant and the Dove (helping each other)
- **ID:** `story-ant-dove`
- **Scenes:**
  1. "A little ant went to the river for a drink."
  2. "Splash! A wave pushed the ant into the water." The ant floats, worried.
  3. "A dove saw her. She dropped a leaf." The leaf floats down.
  4. "The ant climbed on the leaf and floated to the shore. 'Thank you, Dove!'"
  5. "Later, the dove was asleep on a branch, and a boy was about to throw a stone." The boy's hand is raised; keep it light.
  6. "The ant tickled the boy's toe. 'Hee hee!' The stone missed." The dove wakes and flies off safely.
  7. "Friends help friends!" The ant and the dove wave.
- **Ask:** "What did the dove drop for the ant?" (leaf / stone) → leaf.
- **For parents:** When we help others, they help us too.

### C5. The Ant and the Grasshopper (work and sharing; gentle version)
- **ID:** `story-ant-grasshopper`
- **Scenes:**
  1. "In summer, Grasshopper played music all day."
  2. "Ant carried food to her home, one seed at a time."
  3. "'Come and play!' said Grasshopper. 'I'm getting food for winter,' said Ant."
  4. "Winter came. Snow fell. Grasshopper was cold and hungry."
  5. "He knocked on Ant's door. 'Please, can you help me?'"
  6. "Ant shared her food. 'Next summer, let's work and play together!'"
  7. "Grasshopper played music, and everyone danced in the warm ant home."
- **Ask:** "What did Ant carry?" (food / toys) → food.
- **For parents:** Getting ready for later is wise, and sharing is kind. This version keeps the kind ending.

### C6. The Boy Who Cried Wolf (honesty; gentle version)
- **ID:** `story-boy-wolf`
- **Scenes:**
  1. "A boy looked after sheep on a hill."
  2. "He was bored. He shouted, 'Wolf! Wolf!' just for fun."
  3. "The villagers ran up the hill. There was no wolf. The boy laughed."
  4. "He did it again. 'Wolf! Wolf!' The villagers ran up. No wolf. They were not happy."
  5. "Then a real wolf came near the sheep! 'Wolf! Wolf!' cried the boy." The wolf is shown as a cartoon, not scary.
  6. "But nobody came. They thought it was a joke." The sheep run and hide behind rocks, safe.
  7. "The boy said sorry. 'From now on, I will always tell the truth.'" The villagers smile.
- **Ask:** "What should we always tell?" (the truth / jokes) → the truth.
- **For parents:** When we tell the truth, people believe us. In this version all the sheep stay safe.

### C7. The North Wind and the Sun (gentleness)
- **ID:** `story-wind-sun`
- **Scenes:**
  1. "The Wind and the Sun had a game. 'Who can take the man's coat off?'"
  2. "Wind blew, whoosh! The man held his coat tight."
  3. "Wind blew harder! WHOOSH! The man held it tighter."
  4. "Then Sun smiled, warm and bright."
  5. "The man felt warm. He took off his coat!"
  6. "'Being gentle works better,' smiled the Sun." The Wind laughs too.
- **Ask:** "Who made the man take off his coat?" (sun / wind) → sun.
- **For parents:** Being kind and gentle works better than being rough.

### C8. The Monkey and the Crocodile (friendship and sharing; gentle Panchatantra version)
- **ID:** `story-monkey-crocodile`
- **Scenes:**
  1. "A monkey lived in a jamun tree by the river."
  2. "A crocodile swam by. 'Hello! Would you like some jamuns?' said Monkey."
  3. "Monkey threw sweet jamuns. Crocodile loved them!"
  4. "Every day, Monkey shared jamuns. They became best friends."
  5. "'Come and meet my family!' said Crocodile. Monkey rode on his back across the river."
  6. "Crocodile's family loved the jamuns too. They all said thank you."
  7. "Friends share, friends care!" Everyone waves from the riverbank.
- **Ask:** "What fruit did Monkey share?" (jamun / banana) → jamun.
- **For parents:** A friendly version of an Indian classic about sharing and friendship.

### C9. The Dog and His Reflection (greed)
- **ID:** `story-dog-reflection`
- **Scenes:**
  1. "A dog found a big bone. 'Yummy!'"
  2. "He walked over a little bridge."
  3. "He looked down into the water and saw another dog with a bone!" It is his reflection.
  4. "'I want that bone too!' He barked. WOOF!"
  5. "Splash! His bone fell into the water."
  6. "'Oh! That was me in the water,' said the dog. 'I should be happy with what I have.'" Then he finds a stick to play with and smiles.
- **Ask:** "Who was the dog in the water?" (himself / his friend) → himself.
- **For parents:** Wanting more can make us lose what we have. Be happy with what you have.

### C10. The Elephant Who Wanted Friends (helping; Indian folk tale, gentle version)
- **ID:** `story-elephant-friends`
- **Scenes:**
  1. "A big elephant was looking for friends."
  2. "'Monkey, will you be my friend?' 'You're too big to swing in trees!'"
  3. "'Rabbit, will you be my friend?' 'You're too big for my burrow!'"
  4. "The elephant was sad. Then dark clouds came and the river began to rise."
  5. "The little animals were scared. The elephant lifted them onto his back, one, two, three!"
  6. "He carried them to the hill. Everyone was safe."
  7. "'You are big and kind! Please be our friend!'" Everyone hugs the elephant.
- **Ask:** "How did the elephant help?" (carried them / ran away) → carried them.
- **For parents:** Everyone is different, and everyone can be a good friend.

---

# Part D: New stories written for Tiny Trails

### D1. Pip's Big Umbrella (sharing)
- **ID:** `story-pip-umbrella`
- **Scenes:**
  1. "Pip the fox had a big yellow umbrella."
  2. "Pitter-patter! It started to rain."
  3. "Bunny was getting wet. 'Come under my umbrella!' said Pip."
  4. "Then Duckling came. 'Come in, there's room!'"
  5. "Then Squirrel came. They squeezed together, giggling."
  6. "The rain stopped and a rainbow came out. 'Sharing is cosy!'"
- **Ask:** "What colour was the umbrella?" (yellow / blue) → yellow.
- **For parents:** A gentle sharing story that also counts friends and names a colour.

### D2. The Little Seed (patience)
- **ID:** `story-little-seed`
- **Scenes:**
  1. "Mia planted a tiny seed."
  2. "She watered it. Nothing happened."
  3. "The sun shone. Nothing happened. 'Be patient,' said Grandma."
  4. "One morning, a tiny green shoot peeped out!"
  5. "It grew taller and taller."
  6. "A big sunflower smiled at Mia! 'Waiting was worth it!'"
- **Ask:** "What did the seed need?" (water and sun / sweets) → water and sun.
- **For parents:** Good things take time. Also teaches what plants need to grow.

### D3. Bunny Says Sorry (saying sorry)
- **ID:** `story-bunny-sorry`
- **Scenes:**
  1. "Bunny and Bear built a tall block tower."
  2. "Bunny jumped too fast. Crash! The tower fell."
  3. "Bear was sad."
  4. "Bunny felt bad. She took a big breath and said, 'I'm sorry, Bear.'"
  5. "'Let's build it again together,' said Bear."
  6. "They built an even taller tower!"
- **Ask:** "What did Bunny say?" (sorry / bye) → sorry.
- **For parents:** Shows how to say sorry and make things better, which is a big skill at this age.

### D4. The Forest Tidy-Up (caring for nature)
- **ID:** `story-forest-tidy`
- **Scenes:**
  1. "After a picnic, there were wrappers on the grass."
  2. "'Oh no! The forest is sad,' said Owl." A tree frowns.
  3. "The friends picked up every wrapper, one, two, three, four!"
  4. "They put them in the bin."
  5. "The flowers bloomed and the tree smiled."
  6. "'A clean forest is a happy forest!'"
- **Ask:** "Where does rubbish go?" (in the bin / on the grass) → in the bin.
- **For parents:** Teaches caring for nature and the habit of using a bin.

### D5. Moon's Bedtime (bedtime routine)
- **ID:** `story-moon-bedtime`
- **Scenes:**
  1. "The sun said goodnight and the moon came up."
  2. "Little Panda had a warm bath. Splish, splash!"
  3. "He put on his pyjamas and brushed his teeth."
  4. "Mama read a story."
  5. "The moon sang softly: 'Sleep tight, little Panda.'"
  6. "Panda closed his eyes. Goodnight!"
- **Ask:** "What comes before sleep?" (story / park) → story.
- **For parents:** A calm story that shows a bedtime routine, ideal to play at night.

### D6. Ellie Feels Angry (feelings)
- **ID:** `story-ellie-angry`
- **Scenes:**
  1. "Ellie the elephant wanted the red ball. Monkey had it."
  2. "Ellie felt hot and stompy. She was angry!" Her face is red; she stomps.
  3. "Mama said, 'Let's take a big balloon breath.'"
  4. "Ellie breathed in… and out. She felt calmer."
  5. "'Monkey, can I have a turn please?' 'Yes!'"
  6. "They took turns with the ball. Everyone was happy."
- **Ask:** "What helped Ellie feel calm?" (a big breath / shouting) → a big breath.
- **For parents:** Names the feeling of anger and gives a simple way to calm down.

---

# Part E: Make the videos here or with Claude Code? And where to keep them?

## The options

| | **A. Make the videos here, in this chat** | **B. Claude Code builds a video pipeline in your project, renders MP4s and uploads them to Supabase** | **C. No video files: the app animates each scene live from SVG art and timing data** |
|---|---|---|---|
| How it works | I write the animation as code, render MP4 files here, you download and upload them | A small video project in your repo (React-based tool such as Remotion) uses your SVG art, the Kokoro voice, music and the scene notes above, and renders one MP4 per item | The app plays the scenes itself (Reanimated and Skia), with audio from Supabase |
| Voice | **Problem:** the Kokoro voice you use in the app likely can't be installed in this chat's sandbox (it can't download the voice model), so videos would have no matching voice | Same `af_heart` voice as the rest of the app | Same voice |
| Art | I'd have to redraw it here; it wouldn't match your art library exactly | Uses the same SVG art library as the app | Same art |
| Changes later | Every fix means re-rendering here and re-uploading by hand | Edit the script and run one command to re-render and upload | Edit data, ship with EAS Update |
| App size and data | Video files (about 3 to 8 MB each) | Video files (about 3 to 8 MB each) | Tiny (art plus audio, about 0.5 MB each) |
| Speed on cheap phones | Smooth: video playback is handled by the phone's hardware | Smooth | Risky: your app already has lag problems, and long animations make it worse |
| Interactive (tap a character) | No | No (questions are shown after the video, in the app) | Yes |
| Effort | Low for 1 or 2 samples, very high for 39 | Medium once, then low per item | High |

## Recommendation: option B

Have **Claude Code** build the video pipeline in your project, render MP4s, upload them to **Supabase Storage**, and stream or download them in the app.

Why:
1. **One voice, one art style.** Claude Code runs on your PC, where the Kokoro `af_heart` voice and your SVG art already live. The videos will match the rest of the app.
2. **Smooth on budget phones.** Playing a video is light work for a phone. Animating long scenes live (option C) adds to the lag you're already fixing.
3. **Easy to fix and add.** Change a line in the scene file, run one command, and the video re-renders and re-uploads. Adding new stories later is the same process.
4. **This chat's limits.** Here I can't use your voice model or your art files, and each video would have to be downloaded and uploaded by hand.

**The interactive part stays in the app:** after the video ends, the app shows the "Ask" question as a normal tap activity and gives a toffee. You get smooth video plus interaction.

## Storage and cost on Supabase

- **Size:** 39 videos at about 5 MB each (720 × 1280, H.264, about 90 seconds) comes to roughly **200 MB**.
- **Free plan:** 1 GB of file storage, 5 GB of egress plus 5 GB of cached egress a month, and a 50 MB limit per uploaded file (Supabase pricing page, December 2026). That's plenty for testing: about 2,000 video plays a month.
- **At launch:** the Pro plan ($25 a month) includes 100 GB of storage and 250 GB each of egress and cached egress. Beyond that, egress costs $0.09 per GB and cached egress $0.03 per GB.
- **Keep bandwidth low:**
  - The app downloads each video once and keeps it on the phone, so repeat plays use no data.
  - Use public, cacheable URLs so the CDN serves the files.
  - Offer a "download on Wi-Fi only" setting for parents.

## About singing

Text-to-speech voices are good at reading but poor at singing. For the rhymes, use one of these:
- **v1 (now):** the voice chants the rhyme rhythmically over a soft instrumental of the traditional tune. Claude Code can synthesise the tunes from note files, since the traditional melodies in Part A are free to use.
- **v2 (later):** record a real singer for the 5 to 10 most-played rhymes. Singing makes the biggest difference for toddlers.

## A sample from here (optional)

If you want to see the style before Claude Code builds the pipeline, I can make **one short sample animation** here (for example Twinkle, Twinkle) with on-screen words and music but no voice. You can use it as a visual reference for Claude Code.
