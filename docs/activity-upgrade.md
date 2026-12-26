# Activity upgrade (all 360 days), started 2026-12-26

Goal (owner's request): go through every day and activity, fix what is wrong or unclear in how each
activity is shown, make pictures look better (3D look, right colours), add animal sounds, cut the
voice when leaving an activity, fix the cup game and oversized activities.

## How the review was done
- `tools/review-activities.ts <out>` writes one sheet per month: each playable activity's own text
  next to the game the app builds (question, pictures, right answers), plus `templates.txt` (87
  templates cover all 2,146 playable activities) and `words.txt` (265 picture words and how each
  is drawn).
- Month 1 was read line by line; every template was then checked on at least one example; every
  picture word was checked against its drawing.

## Findings (template level, so one fix covers every day that uses it)
| # | Where | Problem | Activities |
| --- | --- | --- | --- |
| F1 | every "Quick replay" | The first question is replaced by "Do you remember this one? Let's play it again!", so the child never hears what to find (e.g. letters A, B, C shown, nobody says "find A"). Follow-up lines are shifted by one ("A circle is round" plays on the clock). | ~700 |
| F2 | "What's missing?" | Only the toys left are shown; the child never sees the first set, so cannot know what is missing. | 12 |
| F3 | counting | The question says "One… two…" even when there is 1 thing. | ~110 |
| F4 | sorting into groups | Baskets carry text signs ("things on my face"); a 2-year-old cannot read them. | 49 |
| F5 | coloured things | "blue ball" is the default ball on a blue disc, not a blue ball (balls and cars in 11 colours). | ~600 pictures |
| F6 | cup game | The ball can be seen under the cup. | 13 |
| F7 | all | The previous activity's voice keeps talking in the next one (lines queue on the day screen). | all |
| F8 | pictures | Weak drawings: nose (brown teardrop), knee, elbow, shoulder, leg, tummy and others. | — |
| F9 | pictures | Flat look; owner wants a richer 3D look. | all |
| F10 | animal sound games, animal pictures | The voice says "Moo!"; real animal and bird sounds on tap wanted. | 24 + all animal pictures |
| F11 | "Match the partners" | Matches identical pictures, but the text means partners ("Eyes and see!"). | 49 |
| F12 | layout | Some activities are too big for the screen (to check per game type on the emulator). | — |

## Plan and status
- [x] F7 voice cut when an activity opens or closes
- [x] F6 cup game: the ball shows only while its cup is lifted; new upright magic cup
- [x] F1 replays keep their real question; "Let's play it again!" is said first
- [x] F2 "What's missing?": show all, cover, then ask
- [x] F3 counting question without "One… two…"
- [x] F4 picture signs on the sorting baskets (new `face` and `body` drawings)
- [x] F5 colour the object itself (ball, car, balloon, cap, umbrella); natural-colour things shown plain
- [x] F8 redraw weak pictures (all 22 gallery sheets reviewed; 40 drawings redrawn or new, `scripts/draw/batch9.py`, `body_parts.py`)
- [x] F9 3D look for every illustration (`shade3d`, applied when drawn)
- [~] F10 animal calls on tap, said by the recorded voice. Real recordings: none usable found without an account (Commons has almost no PD/CC0 farm-animal calls; Freesound CC0 needs a login to download). Human step: download CC0 calls, then wire them in `animalCalls.ts`.
- [x] F11 partner matching (`packages/content/level1/partners.json`; app-filled partners wait for a content review)
- [ ] F12 every game type fits the screen (emulator check)
- [x] New and changed voice lines recorded (upload batch 9 for the grown-up)

## Also fixed on the way
- Instrument game: xylophone instead of a piano (all 13 cards name a drum, bells and a xylophone).
- Manners: two cards ("Thank you", "Sorry") instead of one.
- Wording: shape sorter and shadow how-to lines, shadow cheers ("Yes! The cow!", "Yes! Happy!"),
  "Find the things shaped like a circle!", no double "Listen!" in animal-sound games.
- Stand-in pictures from `plurals.py` (chairs as boxes, corn cobs as carrots, wheels as balls,
  doctor's bags as boxes, birthday cake as three cakes, "X and Y" as three X) replaced.
