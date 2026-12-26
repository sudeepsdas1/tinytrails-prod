"""Batch 9 (activity upgrade): redraws pictures that read badly in the activities, and replaces the
stand-ins plurals.py once used (chairs were boxes, corn cobs were carrots, wheels were balls...).
Run from this folder: python batch9.py"""
import re
from lib import HEAD, TAIL, ROOT, eye, smile, shine, shadow

INK = "#2B2D42"


def find(slug):
    for p in (ROOT / "art").glob(f"*/{slug}.svg"):
        return p
    raise SystemExit(f"missing {slug}")


def inner(slug):
    xml = find(slug).read_text(encoding="utf8")
    return re.search(r"<g stroke=[^>]*>\n(.*)\n</g>\n</svg>", xml, re.S).group(1)


def place(slug, x, y, s, extra=""):
    """An existing drawing, moved and scaled, keeping the outline weight."""
    return f'<g transform="translate({x} {y}) scale({s}){extra}" stroke-width="{round(6 / s)}">\n{inner(slug)}\n</g>'


def three(slug):
    return "\n".join(place(slug, x, y, 0.5) for x, y in ((0, 30), (256, 30), (128, 240)))


def tube(points, width, colour, ink=INK):
    d = "M" + " L".join(f"{x} {y}" for x, y in points)
    return (f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{width + 12}"/>\n'
            f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{width}"/>')


def curve(d, width, colour):
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 12}"/>\n'
            f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{width}"/>')


def write(category, slug, body):
    out = ROOT / "art" / category / f"{slug}.svg"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(HEAD + body.strip() + TAIL, encoding="utf8", newline="\n")
    return slug


SINGLES = {}

# ---------- food ----------
# a fat C-shaped banana (stem at the top, dark tip at the bottom): the earlier wide, flat
# crescent read as a smile at tile size
SINGLES[("food", "banana")] = f"""
<path d="M372 104 C220 120 96 260 160 370 C200 430 330 440 430 400 C340 400 250 360 230 290 C210 220 260 150 372 104 Z" fill="#FFC93C"/>
{shadow("M372 104 C270 150 214 230 236 300 C256 364 340 402 430 400 C330 398 262 352 246 292 C230 230 280 160 372 104 Z", "#E6A800")}
<path d="M352 122 C214 172 158 282 208 350 C246 400 330 414 410 404" fill="none" stroke="#E6A800" stroke-width="8"/>
<path d="M362 108 L378 68 L402 76 L386 114 Z" fill="#A9714B"/>
<circle cx="432" cy="400" r="11" fill="#7F5233"/>
{shine("M292 146 C214 190 164 256 172 322", 12)}
"""

SINGLES[("food", "mango")] = f"""
<path d="M178 132 C92 190 96 384 220 432 C334 474 436 400 424 290 C414 198 332 208 292 168 C262 138 222 106 178 132 Z" fill="#FFC93C"/>
<ellipse cx="344" cy="262" rx="58" ry="44" fill="#FF9F1C" stroke="none" opacity=".8"/>
{shadow("M128 330 C150 420 280 470 380 420 C300 440 190 420 128 330 Z", "#E6A800")}
<path d="M178 132 L164 96" fill="none" stroke="#7F5233" stroke-width="12"/>
<path d="M168 104 C200 56 262 56 296 78 C256 112 204 116 168 104 Z" fill="#7BD389"/>
<path d="M176 102 Q232 86 284 80" fill="none" stroke="#55B368" stroke-width="5"/>
{shine("M150 220 Q156 180 186 160", 14)}
"""

SINGLES[("food", "roti")] = f"""
<ellipse cx="256" cy="330" rx="204" ry="104" fill="#BE8A62"/>
<ellipse cx="256" cy="286" rx="204" ry="104" fill="#D9B08C"/>
<path d="M190 250 q14 -12 30 -2 q-6 16 -24 12 z M300 236 q20 -6 26 8 q-14 12 -26 -8 z M330 310 q16 4 14 18 q-18 2 -14 -18 z M200 320 q18 -4 22 10 q-16 10 -22 -10 z M262 290 q10 -8 18 0 q-8 10 -18 0 z" fill="#8F5A38" stroke="none"/>
<path d="M90 286 Q120 232 196 206" fill="none" stroke="#FFF8E7" stroke-width="10"/>
"""

SINGLES[("food", "birthday_cake")] = f"""
<ellipse cx="256" cy="440" rx="200" ry="34" fill="#FFF8E7"/>
<path d="M110 300 L402 300 L402 432 L110 432 Z" fill="#F6D3B3"/>
<path d="M110 300 L402 300 L402 334 Q382 362 362 334 Q342 362 322 334 Q302 362 282 334 Q262 362 242 334 Q222 362 202 334 Q182 362 162 334 Q142 362 122 334 L110 340 Z" fill="#F15BB5"/>
<path d="M170 212 L342 212 L342 300 L170 300 Z" fill="#F6D3B3"/>
<path d="M170 212 L342 212 L342 240 Q322 262 302 240 Q282 262 262 240 Q242 262 222 240 Q202 262 182 240 L170 246 Z" fill="#FFF8E7"/>
<circle cx="160" cy="390" r="9" fill="#5BC0EB" stroke="none"/><circle cx="256" cy="400" r="9" fill="#FFC93C" stroke="none"/><circle cx="350" cy="386" r="9" fill="#7BD389" stroke="none"/>
<circle cx="210" cy="276" r="8" fill="#FF6B6B" stroke="none"/><circle cx="300" cy="280" r="8" fill="#9B5DE5" stroke="none"/>
<rect x="206" y="146" width="18" height="66" rx="6" fill="#5BC0EB"/><rect x="247" y="136" width="18" height="76" rx="6" fill="#FF6B6B"/><rect x="288" y="146" width="18" height="66" rx="6" fill="#7BD389"/>
<path d="M215 104 C228 122 228 138 215 142 C202 138 202 122 215 104 Z M256 92 C269 110 269 126 256 130 C243 126 243 110 256 92 Z M297 104 C310 122 310 138 297 142 C284 138 284 122 297 104 Z" fill="#FFC93C"/>
"""

# ---------- animals ----------
SINGLES[("animals", "elephant")] = f"""
<path d="M70 236 Q44 280 60 320" fill="none" stroke-width="8"/>
<path d="M52 312 L58 336 L70 312 Z" fill="{INK}"/>
<rect x="150" y="300" width="56" height="140" rx="22" fill="#7B8087"/>
<rect x="290" y="300" width="56" height="140" rx="22" fill="#7B8087"/>
<ellipse cx="226" cy="262" rx="162" ry="118" fill="#9AA0A6"/>
{shadow("M96 320 Q226 400 360 330 Q340 380 226 382 Q120 380 96 320 Z", "#7B8087")}
<rect x="104" y="320" width="62" height="134" rx="24" fill="#9AA0A6"/>
<rect x="250" y="320" width="62" height="134" rx="24" fill="#9AA0A6"/>
<path d="M112 444 h46 M258 444 h46" fill="none" stroke="#FFF8E7" stroke-width="8"/>
{curve("M424 230 C468 270 476 350 446 410 Q436 432 458 430", 42, "#9AA0A6")}
<circle cx="372" cy="214" r="92" fill="#9AA0A6"/>
<path d="M418 286 Q440 312 430 332" fill="none" stroke="#FFF8E7" stroke-width="14"/>
<path d="M336 140 C258 128 240 250 284 316 C318 336 352 300 354 250 Z" fill="#9AA0A6"/>
<path d="M318 172 C278 178 274 250 298 290" fill="none" stroke="#F15BB5" stroke-width="12" opacity=".45"/>
{eye(392, 196, 13)}
<path d="M366 252 Q384 266 404 256" fill="none" stroke-width="5"/>
"""

SINGLES[("animals", "giraffe")] = f"""
<path d="M106 270 Q78 300 84 344" fill="none" stroke-width="7"/>
<path d="M76 336 L84 362 L94 336 Z" fill="#7F5233"/>
{tube([(150, 320), (146, 466)], 26, "#E6A800")}
{tube([(270, 320), (276, 466)], 26, "#E6A800")}
{tube([(310, 270), (376, 92)], 64, "#FFC93C")}
<ellipse cx="214" cy="286" rx="124" ry="70" fill="#FFC93C"/>
{tube([(116, 320), (110, 470)], 28, "#FFC93C")}
{tube([(234, 330), (238, 470)], 28, "#FFC93C")}
<path d="M98 466 h26 M224 466 h28" fill="none" stroke="{INK}" stroke-width="12"/>
<g fill="#B9764E" stroke="none">
<path d="M150 250 q24 -14 40 4 q-6 26 -34 22 q-14 -10 -6 -26 z"/>
<path d="M226 240 q26 -6 34 14 q-12 22 -34 14 q-10 -14 0 -28 z"/>
<path d="M290 270 q20 0 24 18 q-18 16 -30 4 q-4 -14 6 -22 z"/>
<path d="M190 310 q22 -6 30 12 q-14 18 -32 8 q-6 -12 2 -20 z"/>
<path d="M330 214 q18 -4 22 12 q-14 14 -26 4 z"/>
<path d="M348 160 q16 -2 18 12 q-12 12 -22 2 z"/>
</g>
<path d="M370 58 L362 24 M404 62 L408 28" fill="none" stroke-width="8"/>
<circle cx="362" cy="22" r="10" fill="#7F5233"/><circle cx="408" cy="26" r="10" fill="#7F5233"/>
<ellipse cx="400" cy="86" rx="66" ry="40" fill="#FFC93C"/>
<ellipse cx="446" cy="100" rx="28" ry="22" fill="#F6D3B3"/>
<path d="M352 70 Q330 58 324 76 Q340 86 356 82 Z" fill="#E6A800"/>
{eye(398, 74, 11)}
<circle cx="452" cy="96" r="4" fill="{INK}" stroke="none"/>
"""

SINGLES[("animals", "camel")] = f"""
<path d="M100 290 Q76 320 84 356" fill="none" stroke-width="7"/>
{tube([(166, 340), (162, 462)], 26, "#BE8A62")}
{tube([(304, 340), (310, 462)], 26, "#BE8A62")}
{curve("M352 300 C392 280 400 220 404 168", 46, "#E0A982")}
<path d="M106 306 C102 250 146 226 186 226 C206 146 296 146 314 226 C356 230 386 262 382 304 C378 344 340 352 300 352 L162 352 C126 352 108 336 106 306 Z" fill="#E0A982"/>
{shadow("M112 318 C140 352 300 352 376 318 C366 346 330 352 300 352 L162 352 C130 352 116 338 112 318 Z", "#BE8A62")}
{tube([(140, 346), (134, 466)], 28, "#E0A982")}
{tube([(282, 346), (286, 466)], 28, "#E0A982")}
<path d="M120 466 h30 M272 466 h30" fill="none" stroke="{INK}" stroke-width="12"/>
<ellipse cx="430" cy="160" rx="58" ry="34" fill="#E0A982"/>
<path d="M394 132 L384 110 L408 124 Z" fill="#BE8A62"/>
{eye(424, 150, 10)}
<path d="M470 176 Q480 168 486 172" fill="none" stroke-width="5"/>
"""

SINGLES[("animals", "goat")] = f"""
<path d="M98 236 L74 206 L108 222 Z" fill="#FFF8E7"/>
{tube([(150, 320), (148, 440)], 24, "#EBDFC0")}
{tube([(272, 320), (276, 440)], 24, "#EBDFC0")}
<path d="M290 260 L348 160 L408 196 L356 290 Z" fill="#FFF8E7"/>
<ellipse cx="210" cy="278" rx="126" ry="78" fill="#FFF8E7"/>
{shadow("M96 300 Q210 370 330 304 Q310 352 210 356 Q120 352 96 300 Z", "#EBDFC0")}
{tube([(120, 330), (116, 448)], 26, "#FFF8E7")}
{tube([(244, 336), (248, 448)], 26, "#FFF8E7")}
<path d="M104 450 h26 M234 450 h28" fill="none" stroke="#9AA0A6" stroke-width="14"/>
<path d="M372 150 C360 102 382 70 414 62 C398 90 394 118 400 146 Z" fill="#D9B08C"/>
<ellipse cx="398" cy="204" rx="42" ry="70" fill="#FFF8E7" transform="rotate(-34 398 204)"/>
<path d="M428 252 L438 300 L452 250 Z" fill="#EBDFC0"/>
<ellipse cx="344" cy="188" rx="38" ry="15" fill="#E0A982" transform="rotate(24 344 188)"/>
{eye(392, 186, 11)}
<circle cx="438" cy="238" r="5" fill="{INK}" stroke="none"/>
"""

SINGLES[("animals", "ox")] = f"""
<path d="M78 250 Q56 300 66 350" fill="none" stroke-width="8"/>
<path d="M56 340 L66 372 L80 342 Z" fill="{INK}"/>
{tube([(150, 330), (148, 448)], 34, "#7F5233")}
{tube([(300, 330), (304, 448)], 34, "#7F5233")}
<path d="M80 290 C80 220 130 200 200 204 C230 160 300 160 320 206 C370 212 392 250 388 300 C384 350 340 362 300 362 L140 362 C100 362 80 336 80 290 Z" fill="#A9714B"/>
{shadow("M86 320 C120 360 320 364 384 320 C372 352 336 362 300 362 L140 362 C110 362 92 346 86 320 Z", "#7F5233")}
{tube([(118, 350), (114, 458)], 36, "#A9714B")}
{tube([(270, 350), (274, 458)], 36, "#A9714B")}
<path d="M98 460 h34 M256 460 h36" fill="none" stroke="{INK}" stroke-width="14"/>
<path d="M366 196 C350 150 362 112 392 98 C384 124 384 150 396 176 Z M436 196 C452 150 446 112 420 96 C424 124 422 150 412 178 Z" fill="#FFF8E7"/>
<path d="M348 200 Q316 194 312 214 Q330 226 352 220 Z M460 200 Q492 194 496 214 Q478 226 456 220 Z" fill="#7F5233"/>
<path d="M350 200 C350 172 458 172 458 200 L450 290 C446 320 362 320 358 290 Z" fill="#A9714B"/>
<ellipse cx="404" cy="296" rx="52" ry="34" fill="#E0A982"/>
<circle cx="386" cy="298" r="7" fill="{INK}" stroke="none"/><circle cx="422" cy="298" r="7" fill="{INK}" stroke="none"/>
{eye(380, 228, 11)}{eye(428, 228, 11)}
"""

SINGLES[("animals", "lion")] = f"""
<g fill="#D98400">
<circle cx="256" cy="84" r="58"/><circle cx="372" cy="122" r="58"/><circle cx="426" cy="232" r="58"/>
<circle cx="404" cy="350" r="58"/><circle cx="314" cy="426" r="58"/><circle cx="198" cy="426" r="58"/>
<circle cx="108" cy="350" r="58"/><circle cx="86" cy="232" r="58"/><circle cx="140" cy="122" r="58"/>
</g>
<circle cx="256" cy="256" r="176" fill="#FF9F1C" stroke="none"/>
<circle cx="166" cy="146" r="34" fill="#FFC93C"/><circle cx="346" cy="146" r="34" fill="#FFC93C"/>
<circle cx="166" cy="146" r="16" fill="#F6D3B3" stroke="none"/><circle cx="346" cy="146" r="16" fill="#F6D3B3" stroke="none"/>
<circle cx="256" cy="268" r="140" fill="#FFC93C"/>
<ellipse cx="256" cy="320" rx="74" ry="56" fill="#FFF8E7"/>
{eye(208, 238, 15)}{eye(304, 238, 15)}
<path d="M230 288 L282 288 Q276 314 256 316 Q236 314 230 288 Z" fill="#7F5233"/>
<path d="M256 316 L256 336 M256 336 Q236 356 218 340 M256 336 Q276 356 294 340" fill="none" stroke-width="5"/>
<circle cx="216" cy="314" r="4" fill="{INK}" stroke="none"/><circle cx="296" cy="314" r="4" fill="{INK}" stroke="none"/>
"""

# ---------- home ----------
SINGLES[("home", "chair")] = f"""
<rect x="162" y="64" width="34" height="380" rx="10" fill="#7F5233"/>
<rect x="316" y="64" width="34" height="380" rx="10" fill="#7F5233"/>
<rect x="150" y="76" width="212" height="116" rx="24" fill="#A9714B"/>
<path d="M176 132 h160" fill="none" stroke="#7F5233" stroke-width="8"/>
<path d="M122 282 L390 282 L424 330 L88 330 Z" fill="#E0A982"/>
<rect x="88" y="330" width="336" height="30" rx="6" fill="#A9714B"/>
<rect x="100" y="360" width="34" height="108" rx="10" fill="#A9714B"/>
<rect x="378" y="360" width="34" height="108" rx="10" fill="#A9714B"/>
{shine("M140 300 L250 300", 10)}
"""

SINGLES[("home", "doctors_bags")] = f"""
<path d="M196 170 C196 110 316 110 316 170" fill="none" stroke="{INK}" stroke-width="30"/>
<path d="M196 170 C196 110 316 110 316 170" fill="none" stroke="#7F5233" stroke-width="18"/>
<path d="M110 176 L402 176 Q430 176 434 206 L452 410 Q454 440 424 440 L88 440 Q58 440 60 410 L78 206 Q82 176 110 176 Z" fill="#FF6B6B"/>
{shadow("M380 176 L402 176 Q430 176 434 206 L452 410 Q454 440 424 440 L404 440 Z", "#D94F4F")}
<path d="M80 232 L432 232" fill="none" stroke="#D94F4F" stroke-width="8"/>
<rect x="228" y="282" width="56" height="128" rx="8" fill="#FFFFFF"/>
<rect x="192" y="318" width="128" height="56" rx="8" fill="#FFFFFF"/>
<rect x="228" y="318" width="56" height="56" fill="#FFFFFF" stroke="none"/>
<rect x="236" y="214" width="40" height="30" rx="6" fill="#FFC93C"/>
"""

SINGLES[("home", "glass_of_water")] = f"""
<path d="M150 90 L362 90 L334 430 Q332 446 316 446 L196 446 Q180 446 178 430 Z" fill="#FFFFFF"/>
<path d="M162 210 L350 210 L334 430 Q332 446 316 446 L196 446 Q180 446 178 430 Z" fill="#5BC0EB"/>
<ellipse cx="256" cy="210" rx="94" ry="14" fill="#5BC0EB"/>
<ellipse cx="256" cy="210" rx="80" ry="8" fill="#FFFFFF" stroke="none" opacity=".5"/>
{shine("M196 250 L208 400", 14)}
<path d="M150 90 L362 90" fill="none" stroke-width="8"/>
"""

SINGLES[("home", "quilt")] = f"""
<path d="M86 196 Q256 168 426 196 L426 344 Q256 372 86 344 Z" fill="#FFF8E7"/>
<g stroke="none">
<rect x="104" y="200" width="68" height="62" rx="8" fill="#FF6B6B"/><rect x="186" y="194" width="68" height="62" rx="8" fill="#5BC0EB"/>
<rect x="268" y="194" width="68" height="62" rx="8" fill="#FFC93C"/><rect x="350" y="200" width="60" height="62" rx="8" fill="#7BD389"/>
<rect x="104" y="274" width="68" height="62" rx="8" fill="#9B5DE5"/><rect x="186" y="274" width="68" height="66" rx="8" fill="#FF9F1C"/>
<rect x="268" y="274" width="68" height="66" rx="8" fill="#F15BB5"/><rect x="350" y="274" width="60" height="62" rx="8" fill="#5BC0EB"/>
</g>
<path d="M86 196 Q256 168 426 196 L426 344 Q256 372 86 344 Z" fill="none"/>
<path d="M100 210 Q256 186 412 210 M100 330 Q256 356 412 330" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="10 12"/>
<path d="M86 344 Q256 372 426 344 L426 384 Q256 414 86 384 Z" fill="#D94F4F"/>
<path d="M86 384 Q256 414 426 384 L426 420 Q256 450 86 420 Z" fill="#3A9BC9"/>
"""

SINGLES[("home", "spoon")] = f"""
<path d="M246 246 C244 300 228 380 226 430 C226 466 286 466 286 430 C284 380 268 300 266 246 Z" fill="#9AA0A6"/>
<path d="M256 40 C312 40 338 100 332 160 C324 222 290 252 256 254 C222 252 188 222 180 160 C174 100 200 40 256 40 Z" fill="#9AA0A6"/>
<path d="M256 70 C294 70 312 112 308 156 C302 200 280 222 256 224 C232 222 210 200 204 156 C200 112 218 70 256 70 Z" fill="#FFFFFF" opacity=".45"/>
{shine("M226 100 Q214 130 218 160", 12)}
"""

# ---------- vehicles ----------
SINGLES[("vehicles", "wheel")] = f"""
<circle cx="256" cy="256" r="200" fill="#2B2D42"/>
<g fill="none" stroke="#7B8087" stroke-width="12">
<path d="M256 62 L256 92 M256 420 L256 450 M62 256 L92 256 M420 256 L450 256 M119 119 L140 140 M372 372 L393 393 M393 119 L372 140 M119 393 L140 372"/>
</g>
<circle cx="256" cy="256" r="128" fill="#9AA0A6"/>
<g fill="none" stroke="#7B8087" stroke-width="16">
<path d="M256 140 L256 220 M256 292 L256 372 M140 256 L220 256 M292 256 L372 256"/>
</g>
<circle cx="256" cy="256" r="40" fill="#7B8087"/>
<circle cx="256" cy="256" r="12" fill="{INK}" stroke="none"/>
{shine("M140 150 Q170 104 226 92", 12)}
"""

# ---------- music ----------
SINGLES[("music", "guitar")] = f"""
<g transform="rotate(28 256 256)">
<rect x="238" y="20" width="36" height="200" rx="8" fill="#A9714B"/>
<rect x="226" y="6" width="60" height="64" rx="14" fill="#7F5233"/>
<circle cx="218" cy="26" r="8" fill="#FFF8E7"/><circle cx="218" cy="52" r="8" fill="#FFF8E7"/><circle cx="294" cy="26" r="8" fill="#FFF8E7"/><circle cx="294" cy="52" r="8" fill="#FFF8E7"/>
<path d="M256 168 C324 168 344 214 334 254 C330 274 316 282 322 300 C384 312 380 486 256 490 C132 486 128 312 190 300 C196 282 182 274 178 254 C168 214 188 168 256 168 Z" fill="#FF9F1C"/>
{shadow("M330 310 C376 340 372 480 256 488 C350 460 360 360 330 310 Z", "#D98400")}
<circle cx="256" cy="320" r="36" fill="{INK}"/>
<rect x="222" y="416" width="68" height="16" rx="4" fill="#7F5233"/>
<path d="M246 40 L246 420 M256 40 L256 420 M266 40 L266 420" fill="none" stroke="#FFF8E7" stroke-width="3"/>
</g>
"""

SINGLES[("music", "xylophone")] = f"""
<path d="M70 196 L442 226 M70 356 L442 320" fill="none" stroke="{INK}" stroke-width="30"/>
<path d="M70 196 L442 226 M70 356 L442 320" fill="none" stroke="#A9714B" stroke-width="18"/>
<rect x="82" y="150" width="46" height="256" rx="10" fill="#FF6B6B"/>
<rect x="140" y="160" width="46" height="234" rx="10" fill="#FF9F1C"/>
<rect x="198" y="170" width="46" height="212" rx="10" fill="#FFC93C"/>
<rect x="256" y="180" width="46" height="192" rx="10" fill="#7BD389"/>
<rect x="314" y="190" width="46" height="172" rx="10" fill="#5BC0EB"/>
<rect x="372" y="200" width="46" height="152" rx="10" fill="#9B5DE5"/>
<g fill="#FFFFFF" stroke="none">
<circle cx="105" cy="198" r="6"/><circle cx="163" cy="203" r="6"/><circle cx="221" cy="208" r="6"/><circle cx="279" cy="212" r="6"/><circle cx="337" cy="217" r="6"/><circle cx="395" cy="222" r="6"/>
<circle cx="105" cy="354" r="6"/><circle cx="163" cy="349" r="6"/><circle cx="221" cy="344" r="6"/><circle cx="279" cy="339" r="6"/><circle cx="337" cy="334" r="6"/><circle cx="395" cy="329" r="6"/>
</g>
{tube([(250, 470), (420, 400)], 10, "#E0A982")}
{tube([(300, 480), (460, 440)], 10, "#E0A982")}
<circle cx="426" cy="396" r="22" fill="#FF6B6B"/><circle cx="466" cy="438" r="22" fill="#FF6B6B"/>
"""

# ---------- the cups game ----------
SINGLES[("home", "magic_cup")] = f"""
<path d="M176 74 Q256 56 336 74 L414 420 Q256 462 98 420 Z" fill="#FF6B6B"/>
{shadow("M300 70 Q326 72 336 74 L414 420 Q380 432 340 438 Q370 300 300 70 Z", "#D94F4F")}
<path d="M98 420 Q256 462 414 420 L420 454 Q256 498 92 454 Z" fill="#FFC93C"/>
<ellipse cx="256" cy="74" rx="80" ry="16" fill="#D94F4F"/>
<path d="M200 220 L210 244 L236 246 L216 262 L222 288 L200 274 L178 288 L184 262 L164 246 L190 244 Z" fill="#FFC93C"/>
<path d="M300 300 L307 316 L324 317 L311 328 L315 345 L300 336 L285 345 L289 328 L276 317 L293 316 Z" fill="#FFC93C"/>
{shine("M178 120 L150 380", 14)}
"""

# ---------- partners for "Match the partners" ----------
SINGLES[("scenes", "road")] = f"""
<rect x="40" y="60" width="432" height="420" rx="40" fill="#7BD389"/>
<path d="M222 60 L290 60 L452 480 L60 480 Z" fill="#9AA0A6"/>
<path d="M256 84 L256 120 M256 160 L256 214 M256 262 L256 334 M256 388 L256 470" fill="none" stroke="#FFFFFF" stroke-width="14"/>
<path d="M222 60 L60 480 M290 60 L452 480" fill="none" stroke="#FFFFFF" stroke-width="8"/>
<rect x="40" y="60" width="432" height="420" rx="40" fill="none"/>
"""

SINGLES[("scenes", "train_track")] = f"""
<rect x="40" y="60" width="432" height="420" rx="40" fill="#7BD389"/>
<g fill="#A9714B">
<rect x="208" y="84" width="96" height="16" rx="4"/><rect x="186" y="150" width="140" height="20" rx="4"/>
<rect x="158" y="232" width="196" height="24" rx="4"/><rect x="122" y="330" width="268" height="28" rx="4"/>
<rect x="78" y="440" width="356" height="30" rx="4"/>
</g>
<path d="M232 62 L122 478 M280 62 L390 478" fill="none" stroke="{INK}" stroke-width="24"/>
<path d="M232 62 L122 478 M280 62 L390 478" fill="none" stroke="#9AA0A6" stroke-width="12"/>
<rect x="40" y="60" width="432" height="420" rx="40" fill="none"/>
"""

SINGLES[("nature", "sea")] = f"""
<circle cx="380" cy="130" r="56" fill="#FFC93C"/>
<path d="M40 220 Q94 180 148 220 T256 220 T364 220 T472 220 L472 420 Q472 446 446 446 L66 446 Q40 446 40 420 Z" fill="#5BC0EB"/>
<path d="M40 300 Q94 260 148 300 T256 300 T364 300 T472 300 L472 420 Q472 446 446 446 L66 446 Q40 446 40 420 Z" fill="#3A9BC9"/>
<path d="M80 250 Q110 232 140 250 M300 262 Q330 244 360 262 M170 350 Q200 332 230 350 M360 380 Q390 362 420 380" fill="none" stroke="#FFFFFF" stroke-width="10"/>
"""

SINGLES[("home", "toothpaste")] = f"""
<g transform="rotate(-20 256 256)">
<path d="M90 196 L120 206 L106 226 L120 246 L106 266 L120 286 L106 306 L90 316 Z" fill="#9AA0A6"/>
<path d="M110 200 L370 214 L370 298 L110 312 Z" fill="#FFFFFF"/>
<path d="M200 205 L280 209 L280 303 L200 307 Z" fill="#5BC0EB"/>
<rect x="370" y="226" width="46" height="60" rx="10" fill="#FF6B6B"/>
<path d="M416 236 C460 220 476 262 450 276 C470 300 430 318 418 282" fill="#FFFFFF"/>
<path d="M430 250 C450 246 456 262 446 270" fill="none" stroke="#5BC0EB" stroke-width="8"/>
</g>
"""

for (cat, slug), body in SINGLES.items():
    write(cat, slug, body)

# spoon with food, after the spoon is drawn
write("home", "spoon_for_eating", inner("spoon") + '\n<path d="M212 150 C214 110 298 110 300 150 C300 190 212 190 212 150 Z" fill="#FFC93C"/>\n'
      '<circle cx="236" cy="140" r="7" fill="#FFF8E7" stroke="none"/><circle cx="274" cy="152" r="7" fill="#FFF8E7" stroke="none"/>')

write("people", "please", place("face", 76, -10, 0.7) + """
<path d="M70 512 Q80 404 256 396 Q432 404 442 512 Z" fill="#5BC0EB"/>
""" + tube([(150, 476), (238, 420)], 34, "#E0A982") + "\n" + tube([(362, 476), (274, 420)], 34, "#E0A982") + """
<path d="M234 438 C222 396 228 354 250 326 L262 326 C284 354 290 396 278 438 Z" fill="#E0A982"/>
<path d="M256 334 L256 430" fill="none" stroke="#BE8A62" stroke-width="6"/>
<path d="M420 120 C420 96 452 92 456 116 C460 92 492 96 490 120 C488 146 456 162 456 162 C456 162 422 146 420 120 Z" fill="#F15BB5"/>""")

# ---------- pictures made of other pictures ----------
COMBOS = {
    ("food", "bananas"): three("banana"),
    ("animals", "lions"): three("lion"),
    ("food", "corn_cobs"): three("corn"),
    ("home", "chairs"): three("chair"),
    ("home", "glasses_of_water"): three("glass_of_water"),
    ("vehicles", "wheels"): three("wheel"),
    ("food", "vegetables"): "\n".join([
        place("aubergine", 10, 6, 0.5), place("carrot", 250, 0, 0.5),
        place("tomato", 14, 250, 0.48), place("peas", 252, 254, 0.48),
    ]),
    ("animals", "dog_and_puppy"): place("dog", -10, 70, 0.62) + "\n" + place("puppy", 290, 230, 0.42),
    ("home", "bee_and_hive"): place("hive", 20, 130, 0.7) + "\n"
        + '<path d="M330 260 Q300 200 340 170" fill="none" stroke-width="5" stroke-dasharray="4 14"/>\n'
        + place("bee", 300, 40, 0.38),
    ("animals", "fish_and_pond"): (
        '<ellipse cx="256" cy="380" rx="224" ry="96" fill="#5BC0EB"/>\n'
        + shadow("M40 390 Q256 500 472 390 Q460 470 256 476 Q60 470 40 390 Z", "#3A9BC9") + "\n"
        + '<path d="M120 380 Q150 368 180 380 M300 420 Q330 408 360 420" fill="none" stroke="#FFFFFF" stroke-width="8"/>\n'
        + '<ellipse cx="380" cy="360" rx="44" ry="18" fill="#7BD389"/>\n'
        + place("fish", 120, 90, 0.5, " rotate(-20 256 256)")
        + '\n<path d="M180 320 q12 -18 24 0 M300 330 q12 -18 24 0" fill="none" stroke="#FFFFFF" stroke-width="6"/>'
    ),
}
for (cat, slug), body in COMBOS.items():
    write(cat, slug, body)
print("batch9 wrote", len(SINGLES) + 2 + len(COMBOS))
