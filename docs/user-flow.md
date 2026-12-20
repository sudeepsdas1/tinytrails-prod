# Tiny Trails: user experience and flow, as built

Written 2026-12-20 from reading the code and the curriculum. **Nothing here has been seen running on a phone**, so treat the "friction" sections as hypotheses to test, not findings from users.

## 1. The whole journey at a glance

```
FIRST LAUNCH (parent, 7 screens, then the child's world)
 Welcome -> How it works -> Who is exploring? -> About you + voice -> Daily reminder -> Our promise -> Create account
   (pitch)    (4 cards)     (name, birth       (role, accent,       (time, or no)    (4 points +     (Google on
                             month/year, buddy)  speed, hear it)                       consent tick)   Android)
                                                                                                          |
RETURNING PARENT: Welcome -> "I already have an account" -> Sign in -> Home                              v
                                                                                                        HOME (trail)

HOME: winding 365-day trail. Today's day highlighted. Tap a day -> the chapter plays.
      "For grown-ups" button (bottom) -> arithmetic gate -> settings.

A CHAPTER (one day, about 16 min at age 2, 20 min at age 3, 10 to 18 screens)
 Intro -> [ Revision -> Task intro -> Activity -> (Parent card) ] x 4 (age 2) or 5 (age 3) -> Outro
```

## 2. First launch, screen by screen

| # | Screen | What the parent sees and does | Notes |
| --- | --- | --- | --- |
| 1 | Welcome | Four buddy animals, "One playground to learn and grow, together", three promise pills (no ads, short daily chapters, made to share). Buttons: **Get started**, **I already have an account** | The pitch comes before any content |
| 2 | How it works | Four cards: a short chapter each day (15 to 20 min, a new week opens every 7 days), learning by doing, together time away from the screen, everything a toddler explores | Sets the expectation of weekly unlock and off-screen play |
| 3 | Who is exploring? | First name or nickname, birth month and year, pick a buddy (lion, bunny, panda, fox). Next stays disabled until valid | Age decides the level (below) |
| 4 | About you and the voice | "I am (name)'s..." Mum / Dad / Grandparent / Caregiver / Someone else; voice accent (US, UK, Australia, India, Canada, suggested from the phone's region); speed (Gentle / Normal); **Hear the voice** | The voice sample speaks the child's name |
| 5 | Make it a happy habit | Remind me / No reminder; time with -15 / +15 min and five presets (8:00, 12:30, 17:00, 18:30, 19:30). "Miss a day? No stress, just start again." | The phone's notification permission is requested when a reminder is scheduled |
| 6 | Our promise to you | No ads and no chatting; only what we need; saved securely online; grown-ups stay in charge. Must tick "I am this child's parent or legal guardian, and I agree" | Consent gate; Continue is disabled until ticked |
| 7 | Create your grown-up account | Sign in with Google (Android). The child profile is created here, then Home opens | First time the parent has to commit to an account |

**Level is chosen from the birth date, not by the parent.** Under 36 months starts Level 1 (age 2); 36 to 59 months starts Level 2 (age 3). Under 18 months or over 59 months is not accepted. A child under 24 months gets a note that younger toddlers will need lots of help. There are only two levels, so a four-year-old also gets the age-3 content. A parent can switch the level later in the grown-ups area.

## 3. Home: the trail

- Header: streak flame and count (left), the child's buddy and "Hi, Name!" (centre), star count (right). With more than one child, a row of buddy buttons switches child.
- Below it, a winding path of the whole year: Month banners, "Week N: theme" pills, then one round node per day.
- Node states: **done** (yellow, star), **open** (green, play arrow; today's day has a thicker coloured ring), **locked** (grey, lock, with its opening date under it).
- Weekly unlock: days 1 to 7 open on day 1, days 8 to 14 on day 8, and so on. Tapping a locked day shows "Day N opens on (date). Come back then!".
- The list opens scrolled to the first unfinished day.
- Test builds only: every day is open.

## 4. A chapter, step by step

Every chapter screen has, at the bottom, step dots and **Stop for now**. Every spoken line is also shown in a small peach strip, "For the grown-up: ...", so the parent can read what the child is hearing.

1. **Intro.** The buddy, the day's title, a spoken greeting ("Hi (name)! Today we have 4 fun things to do. Ready?"), a **Let's go!** button, and a card for the grown-up with **today's plan**: every task in order, with "(together)" where the parent joins in, the topic, the skill it builds and the minutes.
2. **Revision (before each task).** For almost every task this is "Let's remember!" with two or three pictures from earlier days, a spoken line, and a **Next** button. On the first days it is instead the buddy and a "Hello, (name)! Wave hello!" line. It is never a test.
3. **Task introduction.** "Task 2 of 4", the activity name (for example "Count and tap"), the topic, up to four pictures, a spoken intro line, and **Let's play**. A card for the grown-up says what to do on screen, the words to say together, what it builds and the minutes. (Not shown for parent cards, which explain themselves.)
4. **The activity.** About three minutes. One of 32 kinds (grouped below). A speaker button repeats the instruction. In most games a wrong answer wobbles and says a gentle retry, and the round ends on the right answer; the weekly quiz gives one try and shows the answer. There is no failing.
5. **Parent card, if the task has one.** See section 6.
6. **Outro.** Three stars, the streak, a spoken "Hooray! You finished today's adventure!", a card for the grown-up with a one-line summary of what was practised, and **Back to the trail**.

If the parent taps **Stop for now**, the chapter closes. Next time it starts again from the intro (finished tasks are remembered, but the chapter does not resume where it stopped). A chapter counts as done, and the streak and stars update, only when the outro is reached.

### The activity types a child meets

| Kind | What the child does |
| --- | --- |
| Tap and hear | Tap a picture to hear its name; Next |
| Choice / sound guess | Hear a question or a sound, tap the right picture of two to four |
| Count and tap, quick count | Tap objects while the voice counts; at age 3 pick the number; quick count flashes a group then hides it |
| Quiz | One picture question per word from the week |
| Match, build, sort | Tap a picture, then tap its outline or basket (tap, not drag) |
| Puzzle, memory pairs, patterns, peekaboo cups | Tap puzzle pieces; find pairs; "what comes next?"; find the hidden toy |
| Bubble pop | Pop bubbles of the colour the voice names |
| Trace, draw, paint | Follow dotted lines or draw with a finger; "Finished" after three strokes |
| Instruments | Tap pads to play sounds, copy a pattern, tap a beat per syllable |
| Song and move timer | Clap button; a countdown ring while parent and child move together |
| Story | Turn the pages while it is read aloud; a question at the end |
| Say it | "I said it!" button: the grown-up taps when the child has answered (no microphone) |
| Name builder | Tap the letters of the child's name in order |
| Brain games | Maze, riddles, spot the difference, odd one out, what is missing |

## 5. Together time: the parent's role during play

The curriculum splits tasks into **solo** (the child plays alone while the parent reads the caption) and **with parent**. Across the year:

| | Age 2 (1,460 tasks) | Age 3 (1,825 tasks) |
| --- | --- | --- |
| With a parent | 858 (59%) | 1,029 (56%) |
| Off the screen | 162 | 152 |
| Of which "parent card" tasks | 679 (46%) | 878 (48%) |

So roughly half of everything the app asks is a parent card.

## 6. The parent card

Shown as its own screen (or as the task itself):

- "For the grown-up", the card title (for example "Colour hunt: Meet red").
- If off-screen: "This one is off the screen. Put the phone down and do it together." and the child hears "Look away from the screen. Your grown-up has a job for you."
- Numbered steps, usually one or two (for example "Find 3 things of the same colour at home and line them up together.").
- "Why it helps: ..." (one sentence).
- A count-up timer.
- **We did it** or **Later**. Both move on and both count, so a skipped card never breaks a streak.

Example, Level 1, day 1 (four tasks): Tap and hear (body parts), Count and tap (one and two), Colour hunt (parent card), Show and tell (parent card). Half of the first day is away from the screen.

## 7. The grown-ups area

Reached from the Home button. A **multiplication question** (6 to 9 times 6 to 9) opens it; three wrong answers lock it for 30 seconds. Inside:

- Children: change level, add a child (up to six).
- Voice: accent, speed, hear it. Recorded lines (after the next build) use one voice; the accent applies to the phone's voice.
- Daily reminder: on or off, time.
- Help improve Tiny Trails: share anonymous usage or not (off until chosen).
- Explorers board: join with a nickname, not a real name; sample entries are labelled.
- Account: sign out, delete my account (with confirmation).
- Test builds only: Testing tools, Activity preview.

## 8. Sound and picture right now

- Voice: the phone's text-to-speech. The recorded voice (af_heart) is generated but not yet in the app, and the child's name is never recorded (those lines play without it).
- Pictures: 271 of the 667 pictures are drawn. The other 396 (248 single pictures and 148 concept cards) show a labelled placeholder card.
- Sound effects: instruments, doorbell, rain and similar are synthesised, unreviewed.
- Stories: first-draft text written for this app, not from the curriculum.

## 9. Friction I would test first (from reading the code)

1. **The account comes last.** A parent answers six screens and must sign in before seeing a single activity. There is no "try a sample day first".
2. **Many taps need someone who can read.** Let's go!, Next, Let's play, Turn the page and All done are text buttons. A two-year-old cannot operate the flow alone, so the parent is quietly the navigator.
3. **Stop for now loses the place.** A parent who is interrupted restarts at the intro, and the day only counts at the outro. There is no partial credit and no "continue where you stopped".
4. **Half the tasks ask the parent to put the phone down,** and the screen then shows one or two steps, one repeated "why it helps" sentence (there are only 13 to 16 distinct ones) and a timer that counts up. There is no help on how to do it well, and no picture of the activity.
5. **Revision is almost always a picture and a Next button.** 99% of revisions are two or three pictures with no interaction; on Day 1 the same "Hello! Wave hello!" screen appears before each of the four tasks.
6. **A lot of reading for the grown-up on child screens.** The "For the grown-up" strip, the task card and the day plan are useful, but they share the screen with the child's controls.
7. **Rewards are the same for everyone.** Every completed day gives exactly three stars; stars measure completion, not effort or progress. The streak is the main motivator.
8. **The parent gets little after the day.** One summary sentence on the outro, a streak and a star count. Missed words are recorded but there is no parent view of what the child found hard or what to do next.
9. **Age four gets age-three content,** and a child just under three starts Level 1 by date alone; the parent can change the level but is not told this during setup.
10. **Placeholders and the phone's voice** (until the next build) are the biggest things a child will notice.
