"""Writes out/listen.html so the voices can be compared by ear."""
import csv
import html
from pathlib import Path

out = Path(__file__).resolve().parent / "out"
voices = sorted(p.name for p in out.iterdir() if (p / "report.csv").exists())
table = {}
for voice in voices:
    for r in csv.DictReader((out / voice / "report.csv").open(encoding="utf8")):
        table.setdefault(r["text"], {})[voice] = r["file"]
rows = "".join(
    f"<tr><td>{html.escape(text)}</td>"
    + "".join(f'<td><audio controls preload="none" src="{v}/clips/{files[v]}"></audio></td>' for v in voices)
    + "</tr>"
    for text, files in table.items()
)
head = "".join(f"<th>{v}</th>" for v in voices)
(out / "listen.html").write_text(
    "<!doctype html><meta charset='utf-8'><title>Voice samples</title>"
    "<style>body{font:16px sans-serif;margin:24px}td,th{padding:6px 10px;border-bottom:1px solid #ddd;text-align:left}</style>"
    f"<h1>Voice samples</h1><table><tr><th>Line</th>{head}</tr>{rows}</table>",
    encoding="utf8",
)
print(len(table), "lines x", len(voices), "voices")
