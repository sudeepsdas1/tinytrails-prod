"""Makes the recorded voice clips on the developer's computer. See docs/voice-audio.md.

  python -I generate.py --model-dir DIR --lines samples.txt --out out/voice

Writes clips/<content hash>.mp3 and manifest.json in the layout the `voice` storage bucket uses,
and report.csv for review (not uploaded). Nothing is sent anywhere."""
import argparse
import csv
import hashlib
import io
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

# Must match apps/mobile/src/features/audio/lines.ts
SENTENCE = re.compile(r"""[^.!?]+(?:[.!?]+["'”’)]*|$)""")


def sentences(text):
    return [s.strip() for s in SENTENCE.findall(text) if re.search(r"[A-Za-z0-9]", s)]


def key(sentence):
    return re.sub(r"[^a-z0-9]+", "_", sentence.lower()).strip("_")


def spoken(sentence):
    """What the model is asked to say: a capital and a full stop give a finished intonation."""
    s = sentence[0].upper() + sentence[1:]
    return s if re.search(r"""[.!?]["'”’)]*$""", s) else s + "."


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model-dir", required=True, type=Path)
    p.add_argument("--lines", required=True, type=Path)
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--voice", default="af_heart")
    p.add_argument("--speed", default=0.9, type=float)
    args = p.parse_args()

    kokoro = Kokoro(str(args.model_dir / "kokoro-v1.0.onnx"), str(args.model_dir / "voices-v1.0.bin"))
    lang = "en-gb" if args.voice.startswith("b") else "en-us"
    clips_dir = args.out / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)

    wanted = {}
    for line in args.lines.read_text(encoding="utf8").splitlines():
        for s in sentences(line):
            wanted.setdefault(key(s), s)

    clips, rows = {}, []
    for k, sentence in wanted.items():
        text = spoken(sentence)
        samples, rate = kokoro.create(text, voice=args.voice, speed=args.speed, lang=lang)
        peak = float(np.max(np.abs(samples)))
        if peak == 0:
            raise SystemExit(f"silent clip for: {sentence}")
        buffer = io.BytesIO()
        sf.write(buffer, samples * (0.89 / peak), rate, format="MP3", subtype="MPEG_LAYER_III")
        data = buffer.getvalue()
        name = hashlib.sha256(data).hexdigest()[:16] + ".mp3"
        (clips_dir / name).write_bytes(data)
        clips[k] = name
        seconds = len(samples) / rate
        rows.append([sentence, name, f"{seconds:.2f}", len(data), round(len(data) * 8 / seconds / 1000),
                     rate, kokoro.tokenizer.phonemize(text, lang)])

    manifest = {"format": 1, "voice": args.voice, "speed": args.speed, "clips": clips}
    (args.out / "manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf8")
    with (args.out / "report.csv").open("w", encoding="utf8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["text", "file", "seconds", "bytes", "kbps", "sample_rate", "phonemes"])
        w.writerows(rows)
    total = sum(r[3] for r in rows)
    secs = sum(float(r[2]) for r in rows)
    print(f"{len(rows)} clips, {secs:.1f} s of audio, {total / 1024:.0f} KB, voice {args.voice}")


if __name__ == "__main__":
    main()
