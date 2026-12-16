# Known issues and gaps

Updated 2026-12-16 (end of Phase 5).

## Not verified on a real device
- Nothing has been run on a phone or emulator. Type-check, lint, 30 unit and component tests, the Android bundle export, and an end-to-end test of the Supabase calls pass, but screens have not been looked at on a device.
- Google sign-in, Apple sign-in and fonts are unverified until a development build exists (human-intervention items 13 and 15).

## Not built yet
- **Account deletion** in the app. Needed for Google Play and the App Store before release. Planned with the API (Phase 8). The consent copy deliberately does not promise it yet.
- **Reminders:** the time is saved to the account, but no phone notification is scheduled (Phase 9).
- **Trail map and day player:** the home screen is a placeholder (Phase 6).
- **Privacy policy and terms links** on the consent screen (human-intervention item 14).
- **Parental consent method:** a checkbox is recorded with a version and timestamp. Whether that is legally enough in each launch market needs legal review.
- **Offline use:** account setup needs the internet. Progress sync and offline play are Phase 6 and 8.

## Assumptions to confirm
- Level rule by age (plan Q9) and what happens on missed days (Q11, Q12).
- Apple sign-in appears only on iOS and needs an Apple Developer account.

## Technical notes
- ESLint is pinned to v9 (v10 breaks the React lint plugin).
- Node 22.12 is below Expo's required 22.13 (human-intervention item 9).

## Activities (Phase 7): gaps that need content or a decision
| Gap | Effect now | What would fix it |
| --- | --- | --- |
| Environment sounds are synthesised and unreviewed; no human voice recordings | `audio_choice` plays sounds and voices animal noises; all speech is text-to-speech | Listen on a phone and replace weak sounds; record the lines in `docs/voice-recording-script.csv` |
| No microphone / speech recognition | `voice_answer` relies on a grown-up tapping "I said it!"; the voice models the word after the listening time | Approve a recording or speech library (plan Q2); privacy review for kids' policies |
| Story text is first-draft (101 stories, invented characters) | Played with page turns; last page is the question, no picture options yet | Parent or editor review of wording, especially the body-safety story; story-specific pictures |
| `drag_sort` has no rule for which item goes in which basket | Any placement is accepted | Add a `groups` mapping to the curriculum data |
| `paint` / `free_draw` pictures are not saved to the gallery | The drawing stays on the screen only | Local file saving (expo-file-system) plus the opt-in backup flow |
| Simon says, planning, "what will happen if" in `brain_game` | Fall back to "odd one out" | Needs puzzle data from the user; mazes, riddles (item names only) and spot-the-difference are built |
| `pretend_scene` has no scene scripts (plan Q6) | Generic prop taps | Scene scripts |
| `quick_recall` revision is built into the player, not scored | Always succeeds, as specified | none |
| About 248 single pictures and 148 concept cards are not drawn (numbers, letters, scenes, actions) | Placeholders and label cards | Continue the art batches; glyph paths are needed for numbers and letters |
