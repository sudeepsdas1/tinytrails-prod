"""Helpers for hand-written SVG batches. Each batch file defines ART = {slug: body}; run_batch writes
them to art/<category>/<slug>.svg using the category in packages/content/art-map.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MAP = json.loads((ROOT.parent / "content" / "art-map.json").read_text(encoding="utf8"))
ENTRIES = MAP.get("entries", MAP)

HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n<g stroke="#2B2D42" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">\n'
TAIL = "\n</g>\n</svg>\n"


def eye(x, y, r=14):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#2B2D42" stroke="none"/><circle cx="{x + 5}" cy="{y - 5}" r="5" fill="#FFFFFF" stroke="none"/>'


def smile(x, y, w=40):
    return f'<path d="M{x - w // 2} {y} Q{x} {y + w // 2} {x + w // 2} {y}" fill="none" stroke-width="5"/>'


def shine(d, w=14):
    return f'<path d="{d}" fill="none" stroke="#FFFFFF" stroke-width="{w}"/>'


def shadow(d, c):
    return f'<path d="{d}" fill="{c}" stroke="none"/>'


def run_batch(art):
    wrote = 0
    for slug, body in art.items():
        e = ENTRIES.get(f"img/{slug}.jpg")
        if not e:
            print("not in art map:", slug)
            continue
        out = ROOT / "art" / e["category"] / f"{slug}.svg"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(HEAD + body.strip() + TAIL, encoding="utf8")
        wrote += 1
    print("wrote", wrote)
