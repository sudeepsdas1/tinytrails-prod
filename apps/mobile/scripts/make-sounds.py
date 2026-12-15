"""Synthesises the small sound set the app uses (instruments and feedback chimes) as 16-bit WAV files.
These are original, generated sounds, so there is nothing to license. Run: python scripts/make-sounds.py
Replace any file in assets/sounds with a recorded one of the same name to upgrade it."""

import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
rnd = random.Random(7)


def write(name: str, samples: list[float]) -> None:
    peak = max(1e-9, max(abs(s) for s in samples))
    data = b"".join(struct.pack("<h", int(max(-1, min(1, s / peak * 0.8)) * 32767)) for s in samples)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(data)


def tone(freq, dur, decay=6.0, vib=0.0):
    n = int(RATE * dur)
    return [
        math.sin(2 * math.pi * freq * (i / RATE) + vib * math.sin(2 * math.pi * 6 * i / RATE))
        * math.exp(-decay * i / n)
        for i in range(n)
    ]


def noise(dur, decay=8.0):
    n = int(RATE * dur)
    return [(rnd.random() * 2 - 1) * math.exp(-decay * i / n) for i in range(n)]


def mix(*parts, length=None):
    n = length or max(len(p) for p in parts)
    return [sum(p[i] for p in parts if i < len(p)) for i in range(n)]


def at(parts_with_offset):
    n = max(int(o * RATE) + len(p) for o, p in parts_with_offset)
    out = [0.0] * n
    for o, p in parts_with_offset:
        s = int(o * RATE)
        for i, v in enumerate(p):
            out[s + i] += v
    return out


def slide(f0, f1, dur, decay):
    n = int(RATE * dur)
    ph, out = 0.0, []
    for i in range(n):
        f = f0 + (f1 - f0) * i / n
        ph += 2 * math.pi * f / RATE
        out.append(math.sin(ph) * math.exp(-decay * i / n))
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    write("drum", mix(slide(150, 55, 0.45, 5), [v * 0.3 for v in noise(0.03, 3)]))
    write("bell", mix(tone(880, 1.2, 4), [v * 0.5 for v in tone(1320, 1.0, 5)], [v * 0.3 for v in tone(1760, 0.8, 6)]))
    write("shaker", [v * (0.5 + 0.5 * math.sin(i / 40)) for i, v in enumerate(noise(0.3, 5))])
    write("tambourine", mix(noise(0.35, 7), [v * 0.4 for v in tone(3200, 0.3, 8)], [v * 0.3 for v in tone(4100, 0.25, 9)]))
    write("whistle", tone(1900, 0.55, 3.0, vib=3.0))
    write("chime", at([(0.0, tone(523, 0.5, 5)), (0.12, tone(659, 0.5, 5)), (0.24, tone(784, 0.7, 4))]))
    write("boop", slide(330, 260, 0.25, 6))
    write("pop", mix(slide(900, 300, 0.12, 9), [v * 0.4 for v in noise(0.05, 10)]))
    write("clap", mix(noise(0.12, 14), at([(0.0, noise(0.04, 8)), (0.035, noise(0.05, 8))])))


main()
