"""Lists every fixed line, for a person who records them: writes docs/voice-recording-script.csv.

  python scripts/voice_lines.py

Recordings are hosted outside the app, never bundled (see docs/voice-audio.md)."""
import csv
import json
import re
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
ROOT = APP.parent.parent
CONTENT = ROOT / "packages" / "content"
SCRIPT = ROOT / "docs" / "voice-recording-script.csv"


def slug(text):
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def build_script():
    lines = {}  # text -> (file, kind)
    fixed = set()
    for spec in ("age2_level1.json", "age3_level2.json"):
        level = json.loads((CONTENT / "data" / spec).read_text(encoding="utf8"))
        for options in level.get("voiceDefaults", {}).values():
            fixed.update(o for o in options if not re.search(r"[{@]", o))
        for day in level["days"]:
            for topic in day["topics"]:
                for text in topic.get("voice", {}).values():
                    if isinstance(text, str) and not re.search(r"[{@]", text):
                        fixed.add(text)
    for text in sorted(fixed):
        lines[text] = (f"line_{len(lines) + 1:04d}", "instruction")
    stories = json.loads((CONTENT / "stories" / "stories.json").read_text(encoding="utf8"))
    for level, items in stories.items():
        for story_id, pages in items.items():
            for n, text in enumerate(pages, 1):
                if "{" not in text and text not in lines:
                    lines[text] = (f"story_{level}_{story_id}_{n}", "story")
    with (CONTENT / "data" / "assets_manifest.csv").open(encoding="utf8") as f:
        for row in csv.DictReader(f):
            if row["type"] == "voice" and row["label"] not in lines:
                lines[row["label"]] = (Path(row["file"]).stem, "word")
    with SCRIPT.open("w", encoding="utf8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["file", "kind", "text"])
        for text, (name, kind) in sorted(lines.items(), key=lambda kv: (kv[1][1], kv[1][0])):
            w.writerow([name, kind, text])
    kinds = [k for _, k in lines.values()]
    print({k: kinds.count(k) for k in set(kinds)}, "lines written to", SCRIPT.name)


build_script()
