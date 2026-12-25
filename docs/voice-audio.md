# Recorded voice audio

Recorded lines are hosted outside the app. The APK holds only the code that downloads, caches and
plays them. Status on 2026-12-17: **test samples only** (41 clips), not yet uploaded.

## How it fits together

1. `tools/voice/generate.py` runs on the developer's PC and writes `manifest.json` and
   `clips/<first 16 hex of SHA-256>.mp3`.
2. Both are uploaded to a Supabase Storage bucket named `voice` (public read, no public write).
3. The app reads `<base>/manifest.json` once per start and keeps a copy for offline use. `<base>` is
   `EXPO_PUBLIC_VOICE_BASE_URL`, or else `<Supabase URL>/storage/v1/object/public/voice`.
4. A line is split into sentences. If every sentence is in the manifest, the clips play in order;
   otherwise the whole line uses the phone's text-to-speech.
5. Each clip is downloaded the first time it is played and kept in the app cache.

Code: `apps/mobile/src/features/audio/voice.ts` and `lines.ts`. A test fails if recorded audio is
added under `apps/mobile/assets` (the sound effects in `assets/sounds` are the one exception).

**Changing recordings without a new APK:** upload the new clip and the new `manifest.json`. File
names follow the content, so a changed clip is downloaded again. Removing an entry from the manifest
makes that line use the phone voice. Storage may cache the manifest for up to an hour.

**Public read:** the lines are generic app text with no child data, so the bucket is public rather
than signed-URL. Signed URLs would need the API, which is not deployed.

## Limits of the current version

- Clips sit in the Android cache, which the system may clear when storage is low.
- A line is downloaded when first played, so a new day is not ready offline in advance.
- A download cut off part-way can leave a damaged file; that line then uses the phone voice until
  the cache is cleared.
- Fixing these three needs `expo-file-system` as a direct dependency (not yet approved).
- Child names are never recorded: "Well done, Mia!" plays as "Well done!". The caption still shows
  the name. Lines that cannot be reworded this way use the phone voice.
- Recordings have one voice, so the accent setting applies only to the phone voice.
- Lines the app composes (for example "Where is apple?") are not yet listed for full generation.

## Regenerating

```bash
cd tools/voice
python -m venv <folder outside the app>/venv
<venv>/Scripts/python -m pip install --require-hashes --no-deps --only-binary=:all: -r requirements.lock.txt
<venv>/Scripts/python -I -X utf8 generate.py --model-dir <model folder> --lines samples.txt --out out/af_heart --voice af_heart
python review_page.py   # out/listen.html compares the voices
```

No administrator rights are needed. The model and environment stay outside the repository. On
2026-12-17 they are in a temporary scratch folder, which a reboot or cleanup may delete.

## Downloaded files

From `github.com/thewh1teagle/kokoro-onnx`, release `model-files-v1.0` (published 2025-01-28).
**GitHub publishes no checksum for these files**, so they were not verified against a publisher
value. Sizes matched the release listing. Hashes of what was downloaded:

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `kokoro-v1.0.onnx` | 325532387 | `7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5` |
| `voices-v1.0.bin` | 28214398 | `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d` |

`voices-v1.0.bin` is a zip of 54 NumPy arrays, loaded without pickle.

## Packages

From PyPI, wheels only, pinned with hashes in `tools/voice/requirements.lock.txt`. PyPI listed no
known vulnerabilities for these versions on 2026-12-17.

## Licences (engineering review, not legal advice)

| Item | Licence | Shipped to users? |
| --- | --- | --- |
| Kokoro-82M model and voices | Apache-2.0 | No, only audio made with it |
| kokoro-onnx 0.6.1 | MIT | No |
| onnxruntime, dlinfo, attrs | MIT | No |
| soundfile (libsndfile inside is LGPL) | BSD | No |
| numpy, protobuf, joblib, cloudpickle, pycparser | BSD family | No |
| cffi (MIT-0), flatbuffers and packaging (Apache), typing_extensions (PSF) | permissive | No |
| espeakng-loader | MIT (from GitHub; not stated in the package) | No |
| phonemizer, and the espeak-ng library | **GPL-3** | No, used only on the PC |

To check before commercial release:

- The GPL tools turn text into phonemes on the PC and are not distributed. GPL normally does not
  cover a program's output.
- The model card says Kokoro was trained on permissive and non-copyrighted audio, **including
  synthetic audio from closed commercial speech services**. Whether that matters for Knowky is a
  legal judgement.
- Some training data is CC BY (Koniwa, SIWIS; Japanese and French). Consider crediting it.

Model card: <https://huggingface.co/hexgrad/Kokoro-82M>

## Level 1 recordings (H2, Task 2)

- Generator: `tools/voice/generate_h2.py`, fed by `cd apps/mobile && npx tsx scripts/voice-lines.ts`
  (writes `tools/voice/h2/lines.json`: 1,555 unique sentences as of 2026-12-21, each tagged with the
  months that use it; month 0 holds app-wide lines). The script runs the app's activity logic, so
  every question, how-to line, cheer and hint is listed. Voice `af_heart`, speed 0.9, same as before.
  Run the generator with `<venv>/Scripts/python -E -s -X utf8 generate_h2.py ...` (`-I` hides the
  script's own folder, so `import generate` fails). It skips clips that already exist.
- The app never uses the phone voice: a sentence with no clip is skipped.
- Format: mono AAC-LC `.m4a`, 24 kHz, 48 kbps, encoded by ffmpeg from the pinned PyPI wheel
  `imageio-ffmpeg==0.8.2` (BSD-2-Clause wheel; it bundles an LGPL/GPL ffmpeg build, used only on the
  developer PC and never shipped in the app). Installed with `--require-hashes --no-deps` into the
  same isolated voice env; the hash is in `requirements.lock.txt`.
- Names: `clips/<16 hex>.m4a`, where the hash is SHA-256 of `voice|speed|sentence key`. A clip keeps
  its name until its words, voice or speed change.
- Manifest `h2/manifest.json` (format 2): `clips` (key to file and seconds), `months` (month number
  to the keys it needs; `0` is app-wide; `100` is the Stories and Rhymes shelf, which is not
  prefetched: a story streams its lines when it is opened). As of 2026-12-25: 1,992 sentences,
  2,989 clips in the folder (`upload-7` added the 334 story lines).
- Upload to the bucket as `voice/h2/manifest.json` and `voice/h2/clips/*.m4a`. The old
  `voice/manifest.json` and `voice/clips/` are no longer read and can be deleted.
- App: `prefetchMonth(month)` downloads a month plus the app-wide clips, a few at a time
  (through `expo-audio`'s `downloadFirst`, so no new dependency). Anything not fetched still plays
  on first use, or falls back to the phone voice. Child names are not recorded: the phone voice
  says the name, then the recording follows.

## Rhymes on a beat (polish round 6, samples)

- Tool: `tools/voice/rhyme_tune.py` (same isolated voice env; numpy and the pinned ffmpeg only, no
  new packages). Run from `tools/voice`: `<venv>/Scripts/python -I -X utf8 rhyme_tune.py --model-dir <model>`.
  It writes `out/rhymes/<id>-slower.m4a`, `<id>-livelier.m4a`, a music-only `-backing.m4a` of each,
  a `.json` with every line's start time, and `out/rhymes/index.html` to listen side by side.
- Data: `bpm` and `rhythm` for each rhyme in `packages/content/stories/library.json` (set in
  `scripts/build-story-library.ts`, checked against the line's own words); the tune, one note per
  syllable, in `tools/voice/rhymes/melodies.json`. Twinkle and Baa Baa share the traditional tune
  (public domain); The Sugar Secret's tune is composed for Tiny Trails.
- How the voice is placed: each line is said whole by Kokoro, which keeps its natural phrasing. The
  line is split into words in proportion to how long each word takes on its own, and each split
  moves to the nearest dip in vowel-band energy. Each syllable is then stretched with ffmpeg
  `atempo` (pitch kept) so it starts on its note. The last syllable of a line holds for up to 85%
  of its note, which leaves a short breath. The end of a question lifts 1.5 semitones.
- Music: a glockenspiel playing the tune, a soft bass on the chords (I, IV, V) and a shaker on the
  eighths (claps on 2 and 4 in the livelier version), all synthesised in the script. The voice is
  mixed a little above the music.
- Measured, not heard: in the slower versions about 3 in 4 notes have a vowel starting on them
  (111 of 150). The check undercounts small words such as "the" and "a".
- Not used in the app: rhymes use no AI voice (decided 2026-12-25). The app plays the sing-along
  below instead.

## Sing-along rhymes (what the app plays)

- No voice and no AI: the tune on the glockenspiel, the soft bass and the shaker, all made in the
  script from sine waves and noise, at the calmer tempo, with a one-bar count-in. A grown-up and
  child sing along while each word lights up on its note.
- Run from `tools/voice`: `<venv>/Scripts/python -I rhyme_tune.py --sing-along --app` (numpy and the
  pinned ffmpeg only; no model). It writes `out/rhymes/sing/<id>.m4a` and `<id>.json` for every
  rhyme, with `out/rhymes/sing/index.html` to listen. `--app` copies the rhymes the app can play
  (those with bundled pictures in `src/features/stories/art.generated.ts`) to
  `apps/mobile/assets/rhymes/` (64 kbps AAC, about 330 KB each) and writes
  `src/features/stories/singalong.generated.ts`: each line's start and end and each word's first
  note, in seconds. Run it again when a rhyme gets its pictures.
- Tunes (`rhymes/melodies.json`, one note per syllable): Twinkle and Baa Baa (one tune), Mary Had a
  Little Lamb, Row Your Boat, Hot Cross Buns, Old MacDonald and Itsy Bitsy use their well-known
  public-domain tunes. Humpty Dumpty, Jack and Jill, Hickory Dickory Dock, Hey Diddle Diddle and
  Little Bo-Peep use simple tunes in the traditional style written here. The three chanted rhymes
  (Buckle My Shoe, Pat-a-cake, This Little Piggy) are a two- or three-note chant. Tiny Trails' own
  eight rhymes have new tunes. A line with no beats written is put on the beat from its stresses.
- Free recordings were checked first (2026-12-25): only 4 of the 15 traditional rhymes have one,
  each with a catch. LibriVox's Baby's Songbook (Walter Crane) has Baa Baa, Dickory Dock and Hot
  Cross Buns, sung, public domain in the USA only, with Victorian words that differ from ours.
  Wikimedia Commons has Edison cylinder clips from 1889 and 1890 (Hickory, Jack and Jill: very
  short, very worn, unclear source) and a 7-second Hot Cross Buns tune (CC BY-SA). None covers
  Tiny Trails' own rhymes. Sources: librivox.org/the-babys-songbook-by-walter-crane,
  librivox.org/our-old-nursery-rhymes-by-alfred-moffat, commons.wikimedia.org
  Category:Nursery_rhymes_audio.
- A person singing can be added later without changing the app's timing: sing along to
  `out/rhymes/sing/<id>.m4a` through earphones and mix the voice over the same track.

## Story narration

Story lines that nothing else says (`"style": "story"` in `h2/lines.json`, 184 sentences) are read
at speed 0.82 instead of 0.9, with a gentle warm EQ (+2.5 dB around 200 Hz, -2.5 dB above 5.5 kHz).
Rhymes, questions and the rest of the app keep the normal voice. The style is part of the clip's
name, so these are new files: see the upload list in `docs/human-intervention.md`.
