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


# ------------------------------------------------ everyday sounds for the listening game


def silence(dur):
    return [0.0] * int(RATE * dur)


def smooth(samples, k):
    """Simple low-pass filter: larger k is duller."""
    out, acc = [], 0.0
    for s in samples:
        acc += (s - acc) / k
        out.append(acc)
    return out


def steady(samples_fn, dur):
    """A sound held for `dur` seconds with a short fade in and out."""
    n = int(RATE * dur)
    fade = int(RATE * 0.05)
    return [samples_fn(i / RATE) * min(1, i / fade, (n - i) / fade) for i in range(n)]


def saw(f, t):
    return 2 * ((f * t) % 1) - 1


def ding(freq, dur=0.9):
    return mix(tone(freq, dur, 5), [v * 0.4 for v in tone(freq * 2.76, dur * 0.6, 8)])


def environment():
    write("doorbell", at([(0.0, ding(660, 0.8)), (0.45, ding(523, 1.2))]))
    ring = steady(lambda t: (math.sin(2 * math.pi * 440 * t) + math.sin(2 * math.pi * 480 * t)) * (1 if int(t * 22) % 2 else 0.2), 0.8)
    write("phone", at([(0.0, ring), (1.2, ring)]))
    tick = mix(tone(2200, 0.05, 9), [v * 0.5 for v in noise(0.02, 6)])
    tock = mix(tone(1500, 0.05, 9), [v * 0.5 for v in noise(0.02, 6)])
    write("clock", at([(i * 0.5, tick if i % 2 == 0 else tock) for i in range(6)]))
    hiss = smooth(noise(2.0, 0.3), 3)
    bubbles = [(rnd.random() * 1.8, [v * 0.35 for v in slide(500 + rnd.random() * 700, 1400, 0.05, 4)]) for _ in range(45)]
    write("tap_water", mix(hiss, at(bubbles)))
    drops = [(rnd.random() * 1.9, [v * (0.3 + rnd.random()) for v in slide(2500 + rnd.random() * 1500, 900, 0.025, 6)]) for _ in range(90)]
    write("rain", mix([v * 0.35 for v in smooth(noise(2.0, 0.2), 2)], at(drops)))
    horn = steady(lambda t: saw(349, t) + saw(440, t), 0.35)
    write("car_horn", smooth(at([(0.0, horn), (0.5, horn + horn)]), 3))
    car = steady(lambda t: saw(55 + 40 * min(t, 1.2), t) * (0.7 + 0.3 * math.sin(2 * math.pi * 17 * t)), 1.8)
    write("car", smooth(car, 8))
    drone = steady(lambda t: (saw(98, t) + saw(101, t) + saw(196, t) * 0.5) * (0.4 + 0.6 * min(1, t)), 2.2)
    write("plane", smooth(mix(drone, [v * 0.6 for v in noise(2.2, 0.2)]), 10))
    chuff = smooth(noise(0.16, 5), 4)
    toot = steady(lambda t: math.sin(2 * math.pi * 370 * t) + math.sin(2 * math.pi * 466 * t) + math.sin(2 * math.pi * 554 * t), 0.7)
    write("train", at([(i * 0.24, chuff) for i in range(6)] + [(1.5, toot)] + [(2.3 + i * 0.24, chuff) for i in range(3)]))
    brr = [v * (1 if int(i / RATE * 30) % 2 else 0.25) for i, v in enumerate(ding(2100, 0.45))]
    write("bicycle_bell", at([(0.0, brr), (0.55, brr)]))
    write("piano", at([(i * 0.3, mix(tone(f, 0.9, 5), [v * 0.4 for v in tone(f * 2, 0.6, 7)])) for i, f in enumerate([262, 330, 392, 523])]))
    thud = mix(slide(220, 70, 0.18, 6), [v * 0.25 for v in noise(0.02, 4)])
    write("ball", at([(0.0, thud), (0.42, [v * 0.7 for v in thud]), (0.72, [v * 0.45 for v in thud]), (0.92, [v * 0.3 for v in thud])]))
    write("cup", at([(0.0, ding(1250, 0.5)), (0.35, ding(1180, 0.5))]))
    write("spoon", at([(0.0, ding(2500, 0.3)), (0.18, ding(2700, 0.3)), (0.36, ding(2400, 0.4))]))


environment()


def rewards():
    """A toffee dropping into the glass jar, and the golden toffee's happy sparkle."""
    plink = at([(0.0, mix(ding(1568, 0.35), [v * 0.45 for v in ding(2350, 0.25)])), (0.07, [v * 0.35 for v in ding(2093, 0.3)])])
    write("plink", plink)
    notes = [523, 659, 784, 1047, 1319]
    arpeggio = [(i * 0.09, mix(ding(f, 0.7), [v * 0.3 for v in ding(f * 2, 0.4)])) for i, f in enumerate(notes)]
    shimmer = [(0.45 + i * 0.05, [v * 0.25 for v in ding(2637 + (i % 3) * 400, 0.25)]) for i in range(8)]
    write("golden", at(arpeggio + shimmer))


rewards()


def pluck(freq, dur=1.0):
    """Karplus-Strong plucked string."""
    period = max(2, int(RATE / freq))
    buf = [rnd.random() * 2 - 1 for _ in range(period)]
    out = []
    for i in range(int(RATE * dur)):
        v = buf[i % period]
        nxt = buf[(i + 1) % period]
        buf[i % period] = 0.996 * 0.5 * (v + nxt)
        out.append(v)
    return out


def gifts():
    """Sounds for the gifts in the Memories room, and for opening a gift box."""
    write("squeak", at([(0.0, slide(1400, 2100, 0.16, 2)), (0.2, slide(1500, 2300, 0.2, 2))]))
    write("squeeze", smooth(mix(slide(420, 300, 0.35, 3), [v * 0.25 for v in noise(0.35, 4)]), 3))
    knock = mix(tone(900, 0.09, 14), [v * 0.5 for v in tone(1450, 0.07, 16)], [v * 0.3 for v in noise(0.02, 12)])
    write("clack", at([(0.0, knock), (0.16, [v * 0.8 for v in knock]), (0.28, [v * 0.6 for v in knock])]))
    write("xylophone", at([(i * 0.16, mix(tone(f, 0.45, 9), [v * 0.3 for v in tone(f * 4, 0.2, 14)])) for i, f in enumerate([523, 587, 659, 784, 1047])]))
    swoosh = noise(0.6, 0.5)
    write("whoosh", smooth([v * math.sin(math.pi * i / len(swoosh)) for i, v in enumerate(swoosh)], 6))
    write("siren", smooth(steady(lambda t: math.sin(2 * math.pi * (700 * t + 120 * math.sin(2 * math.pi * 1.6 * t) / (2 * math.pi * 1.6))), 1.4), 2))
    honk = steady(lambda t: 0.6 * saw(220, t) + 0.4 * saw(330, t), 0.5)
    write("toot", smooth(at([(0.0, honk), (0.6, honk)]), 5))
    write("trumpet", smooth(steady(lambda t: saw(300 + 140 * min(1, t * 4), t) * (1 + 0.1 * math.sin(2 * math.pi * 7 * t)), 0.8), 3))
    write("guitar", at([(i * 0.06, [v * 0.6 for v in pluck(f, 1.4)]) for i, f in enumerate([196, 247, 294, 392, 494])]))
    rustle = [v * (0.6 + 0.4 * math.sin(i / 90)) for i, v in enumerate(noise(0.35, 3))]
    write("rustle", smooth(mix(rustle, [v * 0.4 for v in slide(220, 160, 0.3, 5)]), 2))
    fanfare = [(0.0, ding(523, 0.4)), (0.12, ding(659, 0.4)), (0.24, ding(784, 0.4)), (0.4, mix(ding(1047, 1.0), [v * 0.5 for v in ding(1319, 0.9)]))]
    write("tada", at(fanfare + [(0.4, [v * 0.3 for v in noise(0.25, 6)])]))


gifts()


def lullaby():
    """An original music-box tune, looped quietly under the rhymes (12 s, F major: F Dm Bb C, twice).
    11 kHz is plenty for soft bells and keeps the file small. The tail of the last bar is folded back
    onto the start, so the loop has no seam."""
    rate = 11025
    bar = 1.5
    notes = {"F3": 174.61, "D3": 146.83, "Bb2": 116.54, "C3": 130.81, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0,
             "A4": 440.0, "Bb4": 466.16, "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46}
    chords = [("F3", ["F4", "A4", "C5", "F5", "C5", "A4"]), ("D3", ["D4", "F4", "A4", "D5", "A4", "F4"]),
              ("Bb2", ["D4", "F4", "Bb4", "D5", "Bb4", "F4"]), ("C3", ["E4", "G4", "C5", "E5", "C5", "G4"]),
              ("F3", ["F4", "A4", "C5", "F5", "C5", "A4"]), ("D3", ["D4", "F4", "A4", "D5", "A4", "F4"]),
              ("Bb2", ["D4", "F4", "Bb4", "D5", "C5", "Bb4"]), ("F3", ["C5", "A4", "F4", "A4", "C5", "F5"])]
    total = int(rate * bar * len(chords))
    out = [0.0] * (total + rate * 2)

    def bell(f, start, dur, amp, decay):
        s = int(start * rate)
        for i in range(int(dur * rate)):
            t = i / rate
            env = min(1.0, t / 0.005) * math.exp(-decay * t)
            out[s + i] += amp * env * (math.sin(2 * math.pi * f * t) + 0.25 * math.sin(4 * math.pi * f * t) + 0.08 * math.sin(6 * math.pi * f * t))

    for b, (bass, arp) in enumerate(chords):
        t0 = b * bar
        bell(notes[bass], t0, 1.8, 0.35, 1.6)
        for j, n in enumerate(arp):
            bell(notes[n], t0 + j * bar / 6, 1.2, 0.5 if j == 0 else 0.38, 3.2)
    for i in range(total, len(out)):
        out[i - total] += out[i]
    loop = out[:total]
    peak = max(1e-9, max(abs(v) for v in loop))
    data = b"".join(struct.pack("<h", int(v / peak * 0.5 * 32767)) for v in loop)
    with wave.open(str(OUT / "lullaby.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(data)


lullaby()
