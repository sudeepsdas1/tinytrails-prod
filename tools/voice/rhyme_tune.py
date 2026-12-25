"""Sings a rhyme on a beat with the recorded voice (polish round 6). See docs/voice-audio.md.

  python -I rhyme_tune.py --model-dir DIR [--ids rhyme-twinkle,rhyme-baa-baa,rhyme-sugar-secret]
                          [--out out/rhymes]

For each rhyme (it needs `bpm` and `rhythm` in packages/content/stories/library.json and a tune in
rhymes/melodies.json) it writes two versions, <id>-slower.m4a and <id>-livelier.m4a, the same music
with no voice (<id>-<version>-backing.m4a, for a person to sing to), a .json with each line's start
time (for the captions), and out/rhymes/index.html to listen side by side.

How: every line is said whole by the Kokoro voice (so it keeps its natural phrasing). The rhythm
says how many syllables the line has; the loudness peaks of the speech find them; each syllable is
then stretched or squeezed (ffmpeg atempo: the pitch stays the same) so that it starts on its note.
Question lines lift a little in pitch at the end. Under the voice: the tune on a glockenspiel, a
soft bass on the chords, and a shaker (with claps on 2 and 4 in the livelier version), all made
here from sine waves and noise. Nothing is downloaded and nothing is sent anywhere."""
import argparse
import json
import re
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from kokoro_onnx import Kokoro

SR = 24000
HOP = 240  # 10 ms frames for the loudness curve
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
LIBRARY = REPO / "packages" / "content" / "stories" / "library.json"
MELODIES = HERE / "rhymes" / "melodies.json"
FF = imageio_ffmpeg.get_ffmpeg_exe()
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
#            tempo   voice speed  claps
VERSIONS = {"slower": (1.0, 0.88, False), "livelier": (1.2, 1.0, True)}


def midi(name):
    m = re.fullmatch(r"([A-G])(#?)(\d)", name)
    return 12 * (int(m[3]) + 1) + NOTE[m[1]] + (1 if m[2] else 0)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def syllables(rhythm_line):
    """'DID you EAT the SUG-ar? TELL me' -> [{text, word, stressed, q}] (q: ends a question)."""
    out = []
    for w, tok in enumerate(rhythm_line.split()):
        parts = [p for p in re.sub(r"[^A-Za-z'\-]", "", tok).split("-") if p]
        for i, p in enumerate(parts):
            letters = re.sub(r"[^A-Za-z]", "", p)
            out.append({"text": p, "word": w, "stressed": letters.isupper(), "q": "?" in tok and i == len(parts) - 1})
    return out


# ---------------------------------------------------------------------------------------- ffmpeg

def ff(samples, filt):
    cmd = [FF, "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
           "-af", filt, "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"]
    r = subprocess.run(cmd, input=samples.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype="<f4").copy()


def atempo(t):
    """ffmpeg's atempo takes 0.5 to 2 per step; chain steps for more."""
    steps = []
    while t < 0.5:
        steps.append("atempo=0.5")
        t /= 0.5
    while t > 2.0:
        steps.append("atempo=2.0")
        t /= 2.0
    steps.append(f"atempo={t:.5f}")
    return ",".join(steps)


def stretch(x, start, end, target, lift=1.0):
    """x[start:end] made `target` samples long (pitch kept, or lifted by `lift`). Some audio on both
    sides goes through the stretch too, so the joins stay smooth, and is cut off afterwards."""
    n = end - start
    if n <= 0 or target <= 0:
        return np.zeros(max(0, target), dtype=np.float32)
    ctx = 720  # 30 ms
    a, b = max(0, start - ctx), min(len(x), end + ctx)
    r = target / n
    filt = ([f"asetrate={int(round(SR * lift))}", f"aresample={SR}"] if lift != 1.0 else []) + [atempo(1 / (r * lift))]
    y = ff(x[a:b], ",".join(filt))
    s = int(round((start - a) * r))
    y = y[s:s + target]
    return np.pad(y, (0, target - len(y))) if len(y) < target else y


def encode(samples, path):
    cmd = [FF, "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
           "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(path)]
    subprocess.run(cmd, input=samples.astype("<f4").tobytes(), check=True)


# ---------------------------------------------------------------------------- finding syllables

def loudness(x):
    n = len(x) // HOP
    rms = np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12)
    k = np.hanning(5)
    return np.convolve(rms, k / k.sum(), mode="same")


def vowel_db(x):
    """Energy in the vowel band (300 to 2500 Hz) in dB, every 10 ms, smoothed: dips between
    syllables show clearly, while hisses and clicks (s, t, k) barely count."""
    win = 480
    n = max(1, (len(x) - win) // HOP + 1)
    idx = np.arange(win)[None, :] + HOP * np.arange(n)[:, None]
    frames = np.pad(x, (0, win))[idx] * np.hanning(win)
    spec = np.abs(np.fft.rfft(frames, axis=1)) ** 2
    f = np.fft.rfftfreq(win, 1 / SR)
    db = 10 * np.log10(spec[:, (f >= 300) & (f <= 2500)].sum(1) + 1e-10)
    k = np.hanning(7)
    return np.convolve(db, k / k.sum(), mode="same")


def trim(x):
    env = loudness(x)
    on = np.nonzero(env > 0.06 * env.max())[0]
    a = max(0, (on[0] - 2) * HOP)
    b = min(len(x), (on[-1] + 6) * HOP)
    return x[a:b]


_word_cache = {}


def word_length(kokoro, voice, speed, word):
    """How long the voice takes over one word said on its own (for splitting a line fairly)."""
    key = (voice, speed, word.lower())
    if key not in _word_cache:
        raw, _ = kokoro.create(word, voice=voice, speed=speed, lang="en-us")
        _word_cache[key] = len(trim(np.asarray(raw, dtype=np.float32)))
    return _word_cache[key]


def snap(db, frame, reach):
    """The quietest frame (in the vowel band) within `reach` frames of `frame`."""
    a, b = max(1, frame - reach), min(len(db) - 1, frame + reach + 1)
    return a + int(np.argmin(db[a:b])) if b > a else frame


def syllable_starts(kokoro, voice, speed, x, syls, words):
    """Where each syllable starts in the line, in frames. The line is split in proportion to how
    long each word takes on its own, then each split moves to the nearest dip between vowels;
    a word of two or more syllables is split the same way, by its letters."""
    db = vowel_db(x)
    total = len(db)
    lengths = [word_length(kokoro, voice, speed, w) for w in words]
    cum = np.cumsum([0] + lengths) / sum(lengths)
    word_at = [int(round(c * total)) for c in cum]
    for k in range(1, len(words)):
        word_at[k] = snap(db, word_at[k], 8)
    starts = []
    for w in range(len(words)):
        parts = [s for s in syls if s["word"] == w]
        a, b = word_at[w], max(word_at[w] + len(parts), word_at[w + 1])
        sizes = np.array([max(1, len(re.sub(r"[^A-Za-z]", "", s["text"]))) for s in parts], dtype=float)
        inner = np.cumsum(np.concatenate([[0], sizes])) / sizes.sum()
        for j in range(len(parts)):
            f = int(round(a + inner[j] * (b - a)))
            starts.append(f if j == 0 else snap(db, f, 5))
    return starts, db


def onset(db, start, end):
    """Where a syllable is heard to begin: half-way up the rise into its vowel."""
    end = max(start + 1, end)
    peak = start + int(np.argmax(db[start:end]))
    floor = db[start]
    j = start
    while j < peak and db[j] < floor + 0.5 * (db[peak] - floor):
        j += 1
    return j


# ------------------------------------------------------------------------------- instruments

rng = np.random.default_rng(7)


def glock(f, vel=1.0):
    t = np.arange(int(SR * 2.2)) / SR
    y = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t)
            for r, a, d in [(1, 1.0, 0.9), (2.756, 0.32, 0.32), (5.404, 0.14, 0.14), (8.933, 0.05, 0.07)])
    return (y * np.minimum(1, t / 0.0015) * vel).astype(np.float32)


def bass(f, vel=1.0):
    t = np.arange(int(SR * 1.4)) / SR
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return (y * np.exp(-t / 0.45) * np.minimum(1, t / 0.008) * vel).astype(np.float32)


def shaker(vel=1.0):
    n = int(SR * 0.07)
    hp = np.diff(rng.standard_normal(n + 2), n=2)
    t = np.arange(n) / SR
    return (hp * np.exp(-t / 0.016) * np.minimum(1, t / 0.004) * 0.25 * vel).astype(np.float32)


def clap(vel=1.0):
    n = int(SR * 0.16)
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < 700) | (f > 2600)] = 0
    noise = np.fft.irfft(spec, n)
    t = np.arange(n) / SR
    env = sum(np.exp(-np.maximum(0, t - d) / 0.012) * (t >= d) for d in (0, 0.009, 0.019)) + 0.6 * np.exp(-t / 0.05)
    y = noise * env
    return (y / (np.abs(y).max() + 1e-9) * vel).astype(np.float32)


def add(track, at, y, gain=1.0):
    a = int(round(at * SR))
    if a < 0:
        y, a = y[-a:], 0
    b = min(len(track), a + len(y))
    if b > a:
        track[a:b] += y[: b - a] * gain


def chord_root(note_midi):
    """A simple I-IV-V choice for a melody note in C: C E G -> C, F A -> F, D B -> G."""
    pc = note_midi % 12
    return {0: 48, 4: 48, 7: 48, 5: 41, 9: 41, 2: 43, 11: 43}.get(pc, 48)


# ------------------------------------------------------------------------------------- singing

def sing_line(kokoro, voice, speed, line, rhythm, syls, notes, spb):
    """One line, with each syllable starting on its note. Returns (audio, lead-in samples)."""
    text = re.sub(r"[,\"“”]", " ", line)
    raw, rate = kokoro.create(text, voice=voice, speed=speed, lang="en-us")
    assert rate == SR
    x = trim(np.asarray(raw, dtype=np.float32))
    words = [re.sub(r"[^A-Za-z']", "", t) for t in rhythm.split()]
    frames, db = syllable_starts(kokoro, voice, speed, x, syls, words)
    bounds = frames + [len(db)]
    starts = [onset(db, bounds[k], bounds[k + 1]) * HOP for k in range(len(syls))]
    beats = np.cumsum([0] + [b for _, b in notes])  # note onsets in beats
    onsets = [int(round(b * spb * SR)) for b in beats]
    lead = starts[0]  # the first consonant comes just before the beat
    out = np.zeros(lead + onsets[-1] + SR, dtype=np.float32)
    out[:lead] = x[:lead]
    q_at = [k for k, s in enumerate(syls) if s["q"]]
    lifted = {j for q in q_at for j in (q - 1, q)}
    for k in range(len(syls)):
        a = starts[k]
        b = starts[k + 1] if k + 1 < len(syls) else len(x)
        if k + 1 < len(syls):
            target = onsets[k + 1] - onsets[k]
        else:  # the last syllable holds, but stops before the line's last note runs out
            dur = onsets[-1] - onsets[k]
            target = int(min(0.85 * dur, max((b - a) * 1.3, 0.5 * dur)))
        # never squeeze or stretch past what still sounds like speech; the rest is a pause or overlap
        n = b - a
        target_ok = int(np.clip(target, 0.5 * n, 2.4 * n))
        seg = stretch(x, a, b, target_ok, lift=2 ** (1.5 / 12) if k in lifted else 1.0)
        # a syllable too long for its note is cut short (with a fade) rather than talking over the next
        seg = seg[: target + 480]
        fade = min(240, len(seg) // 4)
        if fade:
            seg[:fade] *= np.linspace(0, 1, fade)
            seg[-fade:] *= np.linspace(1, 0, fade)
        add(out, (lead + onsets[k]) / SR, seg)
    return out, lead


def render(item, melody, kokoro, voice, version):
    tempo, speed, claps = VERSIONS[version]
    bpm = item["bpm"] * tempo
    spb = 60.0 / bpm
    lines = melody["lines"]
    intro = 4
    total_beats = intro + sum(sum(b for _, b in ln) for ln in lines) + sum(b for _, b in melody.get("ending", [])) + 4
    n = int((total_beats * spb + 3) * SR)
    voice_t, lead_t, bass_t, beat_t = (np.zeros(n, dtype=np.float32) for _ in range(4))
    timeline = []
    t0 = intro * spb
    # intro: the key note and its fifth, so the child hears where the tune starts
    tonic = midi("C5")
    for b, m in [(0, tonic), (2, tonic + 7)]:
        add(lead_t, b * spb, glock(hz(m), 0.7))
        add(bass_t, b * spb, bass(hz(48), 0.8))
    beat_pos = 0.0
    for li, (line, rhythm, notes) in enumerate(zip(item["lines"], item["rhythm"], lines)):
        syls = syllables(rhythm)
        if len(syls) != len(notes):
            raise SystemExit(f"{item['id']} line {li + 1}: {len(syls)} syllables but {len(notes)} notes")
        sung, lead = sing_line(kokoro, voice, speed, line, rhythm, syls, notes, spb)
        start = t0 + beat_pos * spb
        add(voice_t, start - lead / SR, sung)
        timeline.append({"line": li + 1, "start": round(start - lead / SR, 3)})
        pos = beat_pos
        for (name, beats), s in zip(notes, syls):
            m = midi(name)
            add(lead_t, t0 + pos * spb, glock(hz(m), 1.0 if s["stressed"] else 0.75))
            if abs(pos - round(pos / 2) * 2) < 1e-6:  # every other beat: a soft bass note on the chord
                add(bass_t, t0 + pos * spb, bass(hz(chord_root(m))))
            pos += beats
        beat_pos = pos
    for name, beats in melody.get("ending", []):
        add(lead_t, t0 + beat_pos * spb, glock(hz(midi(name))))
        add(bass_t, t0 + beat_pos * spb, bass(hz(48)))
        beat_pos += beats
    # outro: a rising C chord to finish
    for k, m in enumerate([60 + 12, 64 + 12, 67 + 12, 72 + 12]):
        add(lead_t, t0 + (beat_pos + k * 0.5) * spb, glock(hz(m), 0.8))
    add(bass_t, t0 + beat_pos * spb, bass(hz(48)))
    end_beats = beat_pos + 4
    # rhythm bed: shaker on the eighths (offbeats softer); claps on 2 and 4 when livelier
    b = 0.0
    while b < intro + end_beats - 2:
        on_beat = abs(b - round(b)) < 1e-6
        add(beat_t, b * spb, shaker(1.0 if on_beat else 0.55), 1.0 if (claps or on_beat) else 0.0)
        if claps and on_beat and int(round(b)) % 2 == 1 and b >= intro:
            add(beat_t, b * spb, clap(0.5))
        b += 0.5
    # mix: the voice a little louder than the tune
    voice_t /= np.abs(voice_t).max() + 1e-9
    lead_t /= np.abs(lead_t).max() + 1e-9
    bass_t /= np.abs(bass_t).max() + 1e-9
    beat_t /= np.abs(beat_t).max() + 1e-9
    end = int(((intro + end_beats) * spb + 1.5) * SR)

    def master(m):
        m = np.tanh(1.2 * m[:end]) / np.tanh(1.2)
        return m * (0.89 / (np.abs(m).max() + 1e-9))

    mix = master(1.0 * voice_t + 0.30 * lead_t + 0.20 * bass_t + 0.14 * beat_t)
    # the same music with no voice and the tune a little louder: a guide for a person to sing to
    backing = master(0.55 * lead_t + 0.30 * bass_t + 0.20 * beat_t)
    return mix, backing, {"id": item["id"], "version": version, "bpm": round(bpm), "lines": timeline,
                          "seconds": round(end / SR, 2)}


PAGE = """<!doctype html><meta charset="utf-8"><title>Tiny Trails rhymes on a beat</title>
<style>body{{font:16px system-ui;margin:2rem;max-width:760px}}td{{padding:.4rem .8rem}}audio{{width:260px}}</style>
<h1>Rhymes on a beat: samples</h1><p>Two versions of each. "Music only" is the same tune with no
voice and a one-bar count-in, for a person to sing along to. Local files only.</p>
<table><tr><th></th><th>Slower</th><th>Livelier</th></tr>{rows}</table>"""


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model-dir", required=True, type=Path)
    p.add_argument("--ids", default="rhyme-twinkle,rhyme-baa-baa,rhyme-sugar-secret")
    p.add_argument("--out", default=HERE / "out" / "rhymes", type=Path)
    p.add_argument("--voice", default="af_heart")
    args = p.parse_args()
    library = {i["id"]: i for i in json.loads(LIBRARY.read_text(encoding="utf8"))["items"]}
    melodies = json.loads(MELODIES.read_text(encoding="utf8"))
    kokoro = Kokoro(str(args.model_dir / "kokoro-v1.0.onnx"), str(args.model_dir / "voices-v1.0.bin"))
    args.out.mkdir(parents=True, exist_ok=True)
    rows = []
    for rid in args.ids.split(","):
        item = library[rid]
        if not item.get("rhythm") or not item.get("bpm") or rid not in melodies:
            raise SystemExit(f"{rid}: needs bpm and rhythm in library.json and a tune in melodies.json")
        cells = []
        for version in VERSIONS:
            audio, backing, info = render(item, melodies[rid], kokoro, args.voice, version)
            name = f"{rid}-{version}"
            encode(audio, args.out / f"{name}.m4a")
            encode(backing, args.out / f"{name}-backing.m4a")
            (args.out / f"{name}.json").write_text(json.dumps(info, indent=1), encoding="utf8")
            print(f"  {name}.m4a  {info['bpm']} bpm  {info['seconds']} s")
            cells.append(f'<td><audio controls src="{name}.m4a"></audio><br>{info["bpm"]} bpm, {info["seconds"]:.0f} s'
                         f' &middot; <a href="{name}-backing.m4a">music only</a></td>')
        rows.append(f"<tr><td>{item['title']}</td>{''.join(cells)}</tr>")
    (args.out / "index.html").write_text(PAGE.format(rows="".join(rows)), encoding="utf8")
    print(f"open {args.out / 'index.html'}")


if __name__ == "__main__":
    main()
