"""Makes the Level 1 recorded voice on the developer's computer. See docs/voice-audio.md.

  python -I generate_h2.py --model-dir DIR --lines h2/lines.json --out out/h2 [--limit N]

Writes clips/<hash>.m4a (mono AAC) and manifest.json in the layout of the `voice` bucket under h2/.
The hash comes from the voice, speed and sentence key, so a clip keeps its name until its words
change. Stop and start again at any time: finished clips are kept. Nothing is sent anywhere."""
import argparse
import hashlib
import json
import subprocess
import time
from pathlib import Path

import numpy as np
import imageio_ffmpeg
from kokoro_onnx import Kokoro

from generate import key, phonemes, read_aloud, spoken

BITRATE = "48k"


def clip_name(voice, speed, k):
    return hashlib.sha256(f"{voice}|{speed}|{k}".encode()).hexdigest()[:16] + ".m4a"


def encode(samples, rate, path):
    cmd = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate),
           "-ac", "1", "-i", "-", "-c:a", "aac", "-b:a", BITRATE, "-movflags", "+faststart", str(path)]
    subprocess.run(cmd, input=samples.astype("<f4").tobytes(), check=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model-dir", required=True, type=Path)
    p.add_argument("--lines", required=True, type=Path)
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--voice", default="af_heart")
    p.add_argument("--speed", default=0.9, type=float)
    p.add_argument("--limit", type=int, default=0, help="make at most N new clips (timing test)")
    args = p.parse_args()

    kokoro = Kokoro(str(args.model_dir / "kokoro-v1.0.onnx"), str(args.model_dir / "voices-v1.0.bin"))
    lang = "en-us"
    clips_dir = args.out / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)
    wanted = json.loads(args.lines.read_text(encoding="utf8"))

    done_file = args.out / "done.json"
    settings = {"voice": args.voice, "speed": args.speed, "bitrate": BITRATE}
    state = json.loads(done_file.read_text(encoding="utf8")) if done_file.exists() else {}
    done = state.get("clips", {}) if state.get("settings") == settings else {}

    made, started = 0, time.time()
    for n, item in enumerate(wanted):
        text = item["text"]
        k = key(text)
        name = clip_name(args.voice, args.speed, k)
        if k in done and (clips_dir / name).exists():
            continue
        if args.limit and made >= args.limit:
            break
        said = phonemes(kokoro, read_aloud(spoken(text)), lang)
        samples, rate = kokoro.create(said, voice=args.voice, speed=args.speed, lang=lang, is_phonemes=True)
        peak = float(np.max(np.abs(samples)))
        if peak == 0:
            raise SystemExit(f"silent clip for: {text}")
        encode(samples * (0.89 / peak), rate, clips_dir / name)
        done[k] = {"f": name, "d": round(len(samples) / rate, 2), "t": text}
        made += 1
        if made % 50 == 0:
            done_file.write_text(json.dumps({"settings": settings, "clips": done}), encoding="utf8")
            print(f"{n + 1}/{len(wanted)}  {time.time() - started:.0f} s", flush=True)
    done_file.write_text(json.dumps({"settings": settings, "clips": done}), encoding="utf8")

    elapsed = time.time() - started
    if made:
        print(f"made {made} new clips in {elapsed:.0f} s ({elapsed / made:.2f} s each)")

    # The manifest lists only finished clips; each month lists the keys it needs.
    months = {}
    for item in wanted:
        k = key(item["text"])
        if k in done:
            for m in item["months"]:
                months.setdefault(str(m), []).append(k)
    manifest = {
        "format": 2, "voice": args.voice, "speed": args.speed, "codec": "aac-lc mono " + BITRATE,
        "clips": {k: {"f": v["f"], "d": v["d"]} for k, v in done.items()},
        "months": months,
    }
    (args.out / "manifest.json").write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf8")
    total = sum((clips_dir / v["f"]).stat().st_size for v in done.values())
    secs = sum(v["d"] for v in done.values())
    print(f"{len(done)}/{len(wanted)} clips, {secs:.0f} s of audio, {total / 1024 / 1024:.1f} MB")


if __name__ == "__main__":
    main()
