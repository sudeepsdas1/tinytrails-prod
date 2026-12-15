"""Builds stories/stories.json from stories/age2.txt and age3.txt and checks it against the curriculum.
Run: python scripts/build_stories.py   (or: pnpm --filter @tinytrails/content stories)"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEVELS = {"1": ("age2.txt", "age2_level1.json"), "2": ("age3.txt", "age3_level2.json")}
out, errors = {}, []
for level, (txt, spec) in LEVELS.items():
    need = {}
    for day in json.loads((ROOT / "data" / spec).read_text(encoding="utf8"))["days"]:
        for t in day["topics"]:
            if t["component"] == "story":
                need[t["params"]["storyId"]] = t["params"]["panels"]
    have = {}
    for raw in (ROOT / "stories" / txt).read_text(encoding="utf8").splitlines():
        if not raw.strip() or raw.startswith("#"):
            continue
        sid, body = (p.strip() for p in raw.split("|", 1))
        have[sid] = [p.strip() for p in body.split(" / ")]
    for sid, panels in need.items():
        if sid not in have:
            errors.append(f"level {level}: missing story {sid}")
        elif len(have[sid]) != panels:
            errors.append(f"level {level}: {sid} has {len(have[sid])} pages, curriculum wants {panels}")
        elif not have[sid][-1].endswith("?"):
            errors.append(f"level {level}: {sid} should end with a question")
    for sid in have:
        if sid not in need:
            errors.append(f"level {level}: story {sid} is not used by the curriculum")
    out[level] = have
if errors:
    print("\n".join(errors))
    sys.exit(1)
(ROOT / "stories" / "stories.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
print({k: len(v) for k, v in out.items()}, "stories written")
