"""Round 2b: words the activities use that had no picture (animals, food, vehicles, home, music,
nature, scenes). Written straight to art/<category>/<slug>.svg; slugs follow wordSlug() in the app."""
from lib import HEAD, TAIL, ROOT, eye, smile, shadow, shine

ART = {}  # (category, slug) -> body


def add(category, slug, body):
    ART[(category, slug)] = body


def write(art):
    for (category, slug), body in art.items():
        out = ROOT / "art" / category / f"{slug}.svg"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(HEAD + body.strip() + TAIL, encoding="utf8")
    print("wrote", len(art))


# ---------------------------------------------------------------- animals

def bird(body, dark, belly, beak="#FF9F1C", legs="#FF9F1C", extra=""):
    return f"""
<path d="M130 300 L46 252 L64 340 Z" fill="{dark}"/>
<path d="M220 400 L210 460 M280 400 L290 460 M190 460 L230 460 M270 460 L310 460" fill="none" stroke="{legs}" stroke-width="10"/>
<ellipse cx="236" cy="306" rx="132" ry="100" fill="{body}"/>
<ellipse cx="250" cy="352" rx="82" ry="48" fill="{belly}" stroke="none"/>
<path d="M160 282 Q236 246 306 290 Q262 352 180 340 Z" fill="{dark}"/>
{extra}
<circle cx="352" cy="222" r="80" fill="{body}"/>
<path d="M422 210 L474 230 L422 250 Z" fill="{beak}"/>
{eye(378, 206, 13)}
"""


add("animals", "sparrow", bird("#A9714B", "#7F5233", "#FFF8E7") + """
<path d="M282 196 Q296 140 356 140 Q404 144 424 186 Q360 168 282 196 Z" fill="#7F5233" stroke="none"/>
<circle cx="350" cy="256" r="26" fill="#FFF8E7" stroke="none"/>
""")
add("animals", "pigeon", bird("#9AA0A6", "#7B8087", "#FFF8E7", beak="#2B2D42", legs="#FF6B6B") + """
<path d="M284 266 Q330 300 392 270 Q380 240 360 236 Q320 250 284 266 Z" fill="#9B5DE5" stroke="none"/>
<path d="M290 280 Q336 310 390 282" fill="none" stroke="#7BD389" stroke-width="10"/>
<path d="M200 300 L260 292 M206 320 L262 314" fill="none" stroke-width="5"/>
""")


def four_legs(body, mane, legw=40, extra_back="", extra="", head_extra="", tail=True, muzzle=""):
    legs = "".join(
        f'<rect x="{x}" y="300" width="{legw}" height="150" rx="16" fill="{body}"/>'
        f'<rect x="{x}" y="430" width="{legw}" height="24" rx="8" fill="#2B2D42"/>'
        for x in (136, 196, 300, 352)
    )
    t = f'<path d="M116 220 Q60 260 80 360 Q112 300 124 250 Z" fill="{mane}"/>' if tail else ""
    return f"""
{t}
{extra_back}
{legs}
<path d="M320 232 L368 84 L432 110 L402 250 Z" fill="{body}"/>
<rect x="110" y="186" width="296" height="156" rx="78" fill="{body}"/>
{extra}
<path d="M386 76 L378 28 L412 62 Z" fill="{body}"/>
<ellipse cx="430" cy="130" rx="38" ry="74" fill="{body}" transform="rotate(-35 430 130)"/>
{muzzle}
{head_extra}
{eye(418, 112, 11)}
"""


ZEBRA_STRIPES = """
<path d="M164 196 Q152 262 168 330 M214 188 Q202 262 218 338 M264 188 Q252 262 266 340 M314 190 Q302 262 316 338 M362 200 Q350 262 364 330" fill="none" stroke-width="14"/>
<path d="M150 340 L170 340 M150 380 L170 380 M210 340 L230 340 M210 380 L230 380 M314 340 L334 340 M314 380 L334 380 M366 340 L386 340 M366 380 L386 380" fill="none" stroke-width="12"/>
<path d="M352 140 L402 150 M342 180 L404 192 M334 214 L402 226" fill="none" stroke-width="12"/>
"""
add("animals", "zebra", four_legs(
    "#FFFFFF", "#2B2D42", extra=ZEBRA_STRIPES,
    muzzle='<ellipse cx="460" cy="180" rx="24" ry="26" fill="#2B2D42"/>',
    head_extra='<path d="M372 76 Q330 140 316 228 L336 232 Q350 150 394 86 Z" fill="#2B2D42"/><path d="M420 150 L450 140" fill="none" stroke-width="10"/>'))
add("animals", "horse", four_legs(
    "#A9714B", "#5C3A21",
    muzzle='<ellipse cx="460" cy="180" rx="24" ry="26" fill="#7F5233"/><circle cx="462" cy="176" r="5" fill="#2B2D42" stroke="none"/>',
    head_extra='<path d="M372 76 Q330 140 316 228 L336 232 Q350 150 394 86 Z" fill="#5C3A21"/>'))
add("animals", "deer", four_legs(
    "#A9714B", "#FFF8E7", legw=30, tail=False,
    extra_back='<ellipse cx="116" cy="216" rx="20" ry="26" fill="#FFF8E7"/>',
    extra='<g fill="#FFF8E7" stroke="none"><circle cx="180" cy="230" r="10"/><circle cx="230" cy="214" r="10"/><circle cx="280" cy="232" r="10"/><circle cx="330" cy="216" r="10"/><circle cx="210" cy="262" r="9"/><circle cx="262" cy="262" r="9"/></g>',
    muzzle='<circle cx="466" cy="182" r="12" fill="#2B2D42"/>',
    head_extra='<path d="M396 72 L380 10 M384 40 L350 20 M412 70 L440 14 M430 44 L470 30" fill="none" stroke="#7F5233" stroke-width="12"/>'))
add("animals", "ox", four_legs(
    "#FFF8E7", "#9AA0A6",
    extra='<path d="M290 196 Q320 130 366 176" fill="#FFF8E7"/>' + shadow("M120 300 Q260 352 400 300 L400 320 Q260 360 120 320 Z", "#EBDFC0"),
    muzzle='<ellipse cx="458" cy="182" rx="26" ry="24" fill="#F6D3B3"/><circle cx="452" cy="182" r="5" fill="#2B2D42" stroke="none"/><circle cx="466" cy="182" r="5" fill="#2B2D42" stroke="none"/>',
    head_extra='<path d="M386 74 Q356 64 350 36 M408 74 Q440 64 448 36" fill="none" stroke="#9AA0A6" stroke-width="14"/>'))

add("animals", "yak", f"""
<path d="M86 230 Q60 300 84 340" fill="none" stroke="#3F2814" stroke-width="22"/>
<rect x="140" y="330" width="44" height="120" rx="16" fill="#3F2814"/><rect x="330" y="330" width="44" height="120" rx="16" fill="#3F2814"/>
<path d="M90 250 Q100 160 220 150 Q330 140 400 190 L420 330 L396 360 L372 334 L348 364 L322 336 L296 366 L270 338 L244 366 L218 338 L192 366 L166 338 L140 366 L110 336 Z" fill="#5C3A21"/>
<path d="M150 200 Q200 230 250 200 M260 190 Q310 220 360 196" fill="none" stroke="#3F2814" stroke-width="6"/>
<path d="M366 170 Q340 120 352 90 M450 170 Q480 120 466 90" fill="none" stroke="#FFF8E7" stroke-width="18"/>
<ellipse cx="410" cy="236" rx="66" ry="80" fill="#5C3A21"/>
<ellipse cx="410" cy="286" rx="40" ry="30" fill="#8A5232"/>
<circle cx="398" cy="286" r="5" fill="#2B2D42" stroke="none"/><circle cx="422" cy="286" r="5" fill="#2B2D42" stroke="none"/>
<path d="M350 190 Q410 150 470 190 Q410 170 350 190 Z" fill="#3F2814"/>
{eye(388, 226, 11)}{eye(432, 226, 11)}
""")

add("animals", "hippo", f"""
<rect x="130" y="330" width="60" height="110" rx="22" fill="#9AA0A6"/><rect x="300" y="330" width="60" height="110" rx="22" fill="#9AA0A6"/>
<ellipse cx="240" cy="290" rx="180" ry="120" fill="#9AA0A6"/>
{shadow("M80 320 Q240 420 400 330 Q360 400 240 410 Q120 400 80 320 Z", "#7B8087")}
<circle cx="340" cy="150" r="22" fill="#9AA0A6"/><circle cx="430" cy="150" r="22" fill="#9AA0A6"/>
<circle cx="340" cy="150" r="10" fill="#F15BB5" stroke="none"/><circle cx="430" cy="150" r="10" fill="#F15BB5" stroke="none"/>
<ellipse cx="386" cy="210" rx="72" ry="66" fill="#9AA0A6"/>
<ellipse cx="392" cy="286" rx="96" ry="62" fill="#9AA0A6"/>
<ellipse cx="358" cy="270" rx="10" ry="8" fill="#2B2D42" stroke="none"/><ellipse cx="426" cy="270" rx="10" ry="8" fill="#2B2D42" stroke="none"/>
{smile(392, 310, 70)}
<circle cx="320" cy="300" r="12" fill="#F15BB5" stroke="none"/><circle cx="464" cy="300" r="12" fill="#F15BB5" stroke="none"/>
{eye(360, 198, 12)}{eye(414, 198, 12)}
""")

add("animals", "crocodile", f"""
<rect x="150" y="320" width="40" height="70" rx="14" fill="#55B368"/><rect x="300" y="320" width="40" height="70" rx="14" fill="#55B368"/>
<path d="M20 290 Q100 300 150 260 L380 250 Q470 250 492 290 Q470 320 380 320 L150 330 Q90 330 20 290 Z" fill="#7BD389"/>
<path d="M150 260 L170 230 L190 258 L210 228 L230 256 L250 226 L270 254 L290 226 L310 252 L330 228 L350 250" fill="#55B368"/>
<path d="M380 286 L490 290" fill="none" stroke-width="5"/>
<path d="M400 287 L408 300 L416 288 M430 288 L438 301 L446 289 M460 289 L468 302 L476 290" fill="#FFFFFF" stroke-width="4"/>
<path d="M180 330 Q260 346 360 322" fill="none" stroke="#FFF8E7" stroke-width="12"/>
<circle cx="400" cy="246" r="26" fill="#7BD389"/>
{eye(402, 244, 11)}
<circle cx="480" cy="272" r="5" fill="#2B2D42" stroke="none"/>
""")

add("animals", "snake", f"""
<path d="M110 420 Q60 420 70 380 Q80 340 180 340 L330 340 Q420 340 420 290 Q420 240 330 240 L210 240 Q130 240 130 196 Q130 150 210 150 L290 150" fill="none" stroke="#2B2D42" stroke-width="72"/>
<path d="M110 420 Q60 420 70 380 Q80 340 180 340 L330 340 Q420 340 420 290 Q420 240 330 240 L210 240 Q130 240 130 196 Q130 150 210 150 L290 150" fill="none" stroke="#7BD389" stroke-width="60"/>
<path d="M170 340 L180 340 M250 340 L260 340 M330 240 L340 240 M220 240 L230 240" fill="none" stroke="#FFC93C" stroke-width="30"/>
<path d="M374 150 L420 150 L440 136 M420 150 L440 164" fill="none" stroke="#FF6B6B" stroke-width="6"/>
<ellipse cx="320" cy="150" rx="66" ry="52" fill="#7BD389"/>
{eye(312, 132, 12)}{eye(350, 132, 12)}
{smile(334, 164, 34)}
""")

add("animals", "swan", f"""
<path d="M20 420 Q80 400 140 420 Q200 440 256 420 Q312 400 372 420 Q432 440 492 420 L492 492 L20 492 Z" fill="#5BC0EB"/>
<path d="M90 330 Q100 420 240 420 L370 410 Q430 400 430 330 Q380 360 320 350 Q240 280 160 300 Q120 260 90 330 Z" fill="#FFFFFF"/>
<path d="M170 330 Q240 300 300 360 Q230 380 170 330 Z" fill="#FFF8E7"/>
<path d="M330 360 Q300 280 340 200 Q370 130 330 100 Q300 80 280 110" fill="none" stroke="#2B2D42" stroke-width="50"/>
<path d="M330 360 Q300 280 340 200 Q370 130 330 100 Q300 80 280 110" fill="none" stroke="#FFFFFF" stroke-width="38"/>
<path d="M262 104 L214 126 L270 130 Z" fill="#FF9F1C"/>
<path d="M264 104 L274 128" fill="none" stroke-width="10"/>
{eye(300, 100, 9)}
""")

add("animals", "peacock", f"""
<g fill="#7BD389">
<path d="M256 330 L60 140 Q40 260 120 340 Z"/><path d="M256 330 L130 60 Q80 180 140 280 Z"/><path d="M256 330 L256 30 Q190 140 210 270 Z"/>
<path d="M256 330 L256 30 Q322 140 302 270 Z"/><path d="M256 330 L382 60 Q432 180 372 280 Z"/><path d="M256 330 L452 140 Q472 260 392 340 Z"/>
</g>
<g stroke-width="4">
<circle cx="110" cy="230" r="22" fill="#5BC0EB"/><circle cx="160" cy="140" r="22" fill="#5BC0EB"/><circle cx="234" cy="100" r="22" fill="#5BC0EB"/>
<circle cx="278" cy="100" r="22" fill="#5BC0EB"/><circle cx="352" cy="140" r="22" fill="#5BC0EB"/><circle cx="402" cy="230" r="22" fill="#5BC0EB"/>
</g>
<g fill="#9B5DE5" stroke="none">
<circle cx="110" cy="230" r="10"/><circle cx="160" cy="140" r="10"/><circle cx="234" cy="100" r="10"/><circle cx="278" cy="100" r="10"/><circle cx="352" cy="140" r="10"/><circle cx="402" cy="230" r="10"/>
</g>
<path d="M236 440 L230 480 M276 440 L282 480" fill="none" stroke="#FF9F1C" stroke-width="10"/>
<ellipse cx="256" cy="370" rx="70" ry="86" fill="#3A9BC9"/>
<path d="M256 320 Q300 250 280 200" fill="none" stroke="#2B2D42" stroke-width="46"/>
<path d="M256 320 Q300 250 280 200" fill="none" stroke="#3A9BC9" stroke-width="34"/>
<circle cx="276" cy="190" r="38" fill="#3A9BC9"/>
<path d="M268 152 L256 110 M278 150 L280 108 M288 152 L304 112" fill="none" stroke-width="4"/>
<circle cx="256" cy="110" r="7" fill="#3A9BC9"/><circle cx="280" cy="108" r="7" fill="#3A9BC9"/><circle cx="304" cy="112" r="7" fill="#3A9BC9"/>
<path d="M310 192 L340 200 L310 210 Z" fill="#FFC93C"/>
{eye(288, 182, 9)}
""")

add("animals", "butterfly", f"""
<path d="M246 240 C180 100 60 90 70 200 C78 270 170 280 246 260 Z" fill="#9B5DE5"/>
<path d="M266 240 C332 100 452 90 442 200 C434 270 342 280 266 260 Z" fill="#9B5DE5"/>
<path d="M246 270 C170 280 110 340 140 400 C176 450 236 380 246 300 Z" fill="#F15BB5"/>
<path d="M266 270 C342 280 402 340 372 400 C336 450 276 380 266 300 Z" fill="#F15BB5"/>
<circle cx="150" cy="196" r="30" fill="#FFC93C"/><circle cx="362" cy="196" r="30" fill="#FFC93C"/>
<circle cx="180" cy="360" r="18" fill="#FFF8E7"/><circle cx="332" cy="360" r="18" fill="#FFF8E7"/>
<rect x="238" y="180" width="36" height="220" rx="18" fill="#2B2D42"/>
<path d="M246 186 Q220 120 196 110 M266 186 Q292 120 316 110" fill="none" stroke-width="6"/>
<circle cx="196" cy="110" r="10" fill="#2B2D42"/><circle cx="316" cy="110" r="10" fill="#2B2D42"/>
""")

add("animals", "dragonfly", f"""
<g fill="#FFFFFF">
<path d="M240 170 Q140 90 60 120 Q60 170 240 190 Z"/><path d="M272 170 Q372 90 452 120 Q452 170 272 190 Z"/>
<path d="M240 206 Q150 250 80 250 Q80 210 240 196 Z"/><path d="M272 206 Q362 250 432 250 Q432 210 272 196 Z"/>
</g>
<path d="M110 130 Q170 140 220 172 M402 130 Q342 140 292 172 M130 236 Q180 220 230 204 M382 236 Q332 220 282 204" fill="none" stroke="#5BC0EB" stroke-width="4"/>
<rect x="240" y="180" width="32" height="280" rx="16" fill="#5BC0EB"/>
<path d="M240 240 L272 240 M240 290 L272 290 M240 340 L272 340 M240 390 L272 390" fill="none" stroke="#3A9BC9" stroke-width="5"/>
<circle cx="256" cy="150" r="46" fill="#3A9BC9"/>
{eye(236, 144, 12)}{eye(276, 144, 12)}
""")

add("animals", "mosquito", f"""
<path d="M214 300 L140 380 L120 470 M236 310 L210 400 L200 480 M276 310 L302 400 L312 480 M298 300 L372 380 L392 470" fill="none" stroke-width="6"/>
<path d="M232 230 Q150 110 90 150 Q90 220 232 250 Z" fill="#FFFFFF"/><path d="M280 230 Q362 110 422 150 Q422 220 280 250 Z" fill="#FFFFFF"/>
<ellipse cx="256" cy="300" rx="38" ry="80" fill="#9AA0A6"/>
<path d="M222 290 L290 290 M224 320 L288 320 M230 350 L282 350" fill="none" stroke="#7B8087" stroke-width="6"/>
<circle cx="256" cy="190" r="44" fill="#9AA0A6"/>
<path d="M262 230 L262 276" fill="none" stroke-width="7"/>
<path d="M236 152 L210 100 M276 152 L302 100" fill="none" stroke-width="5"/>
{eye(240, 184, 11)}{eye(276, 184, 11)}
""")


def hopper(body, dark):
    return f"""
<path d="M120 120 Q200 40 300 170 M150 110 Q260 30 320 170" fill="none" stroke-width="5"/>
<path d="M250 300 L230 400 L180 400 M290 300 L310 400 L340 400" fill="none" stroke="{dark}" stroke-width="14"/>
<path d="M120 270 Q200 240 360 250 Q420 260 420 290 Q400 320 330 320 L150 320 Q100 310 120 270 Z" fill="{body}"/>
<path d="M150 262 Q250 230 340 262 Q260 300 150 262 Z" fill="{dark}"/>
<path d="M190 290 L130 170 L120 400" fill="none" stroke="#2B2D42" stroke-width="38"/>
<path d="M190 290 L130 170 L120 400" fill="none" stroke="{body}" stroke-width="26"/>
<circle cx="392" cy="236" r="56" fill="{body}"/>
{eye(408, 222, 13)}
{smile(410, 254, 28)}
"""


add("animals", "grasshopper", hopper("#7BD389", "#55B368"))
add("animals", "cricket_insect", hopper("#8A5232", "#5C3A21"))

# ---------------------------------------------------------------- food

add("food", "samosa", f"""
<ellipse cx="256" cy="430" rx="220" ry="40" fill="#FFFFFF"/>
<path d="M256 70 L450 410 Q256 450 62 410 Z" fill="#FFC93C"/>
{shadow("M256 70 L450 410 Q360 430 300 432 Z", "#E6A800")}
<path d="M256 70 L300 432" fill="none" stroke-width="5"/>
<path d="M96 400 L110 380 L124 404 L140 384 L156 408 L172 388 L188 410 L204 390 L220 412" fill="none" stroke="#E6A800" stroke-width="5"/>
<g fill="#D98400" stroke="none"><circle cx="200" cy="300" r="6"/><circle cx="230" cy="250" r="6"/><circle cx="250" cy="340" r="6"/><circle cx="350" cy="320" r="6"/><circle cx="210" cy="190" r="6"/></g>
""")

add("food", "watermelon", f"""
<path d="M40 200 L472 200 Q472 450 256 450 Q40 450 40 200 Z" fill="#55B368"/>
<path d="M70 200 L442 200 Q442 420 256 420 Q70 420 70 200 Z" fill="#FFFFFF" stroke="none"/>
<path d="M86 200 L426 200 Q426 400 256 400 Q86 400 86 200 Z" fill="#FF6B6B"/>
<g fill="#2B2D42" stroke="none">
<ellipse cx="170" cy="250" rx="8" ry="14"/><ellipse cx="240" cy="270" rx="8" ry="14"/><ellipse cx="310" cy="250" rx="8" ry="14"/>
<ellipse cx="200" cy="330" rx="8" ry="14"/><ellipse cx="280" cy="340" rx="8" ry="14"/><ellipse cx="350" cy="310" rx="8" ry="14"/>
</g>
<path d="M40 200 L472 200" fill="none"/>
""")

add("food", "idli", f"""
<path d="M40 340 Q256 230 472 340 Q256 470 40 340 Z" fill="#7BD389"/>
<path d="M60 340 Q256 300 452 340" fill="none" stroke="#55B368" stroke-width="6"/>
<path d="M90 330 Q90 260 170 260 Q250 260 250 330 Q170 352 90 330 Z" fill="#FFFFFF"/>
<path d="M262 330 Q262 260 342 260 Q422 260 422 330 Q342 352 262 330 Z" fill="#FFFFFF"/>
<path d="M176 230 Q176 160 256 160 Q336 160 336 230 Q256 252 176 230 Z" fill="#FFFFFF"/>
<path d="M120 300 Q170 286 220 300 M292 300 Q342 286 392 300 M206 200 Q256 186 306 200" fill="none" stroke="#EBDFC0" stroke-width="6"/>
<ellipse cx="400" cy="150" rx="70" ry="30" fill="#FFF8E7"/>
<ellipse cx="400" cy="146" rx="52" ry="18" fill="#7BD389" stroke="none"/>
""")

add("food", "dal", f"""
<ellipse cx="256" cy="230" rx="200" ry="56" fill="#FFF8E7"/>
<ellipse cx="256" cy="232" rx="176" ry="42" fill="#FFC93C"/>
<g fill="#E6A800" stroke="none"><circle cx="190" cy="226" r="9"/><circle cx="240" cy="244" r="9"/><circle cx="300" cy="222" r="9"/><circle cx="330" cy="244" r="9"/><circle cx="210" cy="250" r="7"/></g>
<path d="M240 220 L250 210 M270 236 L282 228" fill="none" stroke="#55B368" stroke-width="8"/>
<path d="M56 232 Q70 420 256 420 Q442 420 456 232 Q440 288 256 288 Q72 288 56 232 Z" fill="#FFFFFF"/>
<path d="M90 300 Q256 340 422 300" fill="none" stroke="#5BC0EB" stroke-width="10"/>
<path d="M200 420 L190 450 L322 450 L312 420" fill="#EBDFC0"/>
""")

add("food", "potato", f"""
<path d="M80 270 Q70 160 200 150 Q300 140 380 170 Q460 210 440 300 Q420 380 300 380 Q160 390 100 340 Q80 310 80 270 Z" fill="#E0A982"/>
{shadow("M380 170 Q460 210 440 300 Q420 380 300 380 Q400 330 410 260 Q414 210 380 170 Z", "#BE8A62")}
<g fill="#8A5232" stroke="none"><circle cx="170" cy="230" r="8"/><circle cx="250" cy="200" r="7"/><circle cx="320" cy="250" r="8"/><circle cx="200" cy="310" r="7"/><circle cx="360" cy="320" r="6"/></g>
""")

add("food", "curd", f"""
<ellipse cx="256" cy="190" rx="190" ry="54" fill="#A9714B"/>
<ellipse cx="256" cy="194" rx="164" ry="38" fill="#FFFFFF"/>
<path d="M200 186 Q230 170 260 186 Q290 202 320 186" fill="none" stroke="#EBDFC0" stroke-width="6"/>
<path d="M66 190 Q60 420 256 430 Q452 420 446 190 Q430 250 256 252 Q82 250 66 190 Z" fill="#A9714B"/>
{shadow("M360 240 Q440 220 446 190 Q452 420 256 430 Q400 400 400 280 Z", "#7F5233")}
<path d="M100 300 Q256 330 412 300" fill="none" stroke="#FFF8E7" stroke-width="10"/>
<ellipse cx="380" cy="140" rx="40" ry="16" fill="#9AA0A6" transform="rotate(-20 380 140)"/>
<path d="M350 160 L300 220" fill="none" stroke="#9AA0A6" stroke-width="14"/>
""")

add("food", "cucumber", f"""
<rect x="40" y="170" width="340" height="130" rx="65" fill="#55B368" transform="rotate(-20 210 235)"/>
<path d="M90 230 L130 220 M170 210 L210 196 M250 180 L290 168 M110 270 L150 256 M200 250 L240 236" fill="none" stroke="#7BD389" stroke-width="8"/>
<circle cx="380" cy="350" r="92" fill="#55B368"/>
<circle cx="380" cy="350" r="76" fill="#7BD389" stroke="none"/>
<circle cx="380" cy="350" r="60" fill="#FFF8E7" stroke="none"/>
<g fill="#7BD389" stroke="none"><ellipse cx="380" cy="320" rx="6" ry="12"/><ellipse cx="380" cy="380" rx="6" ry="12"/><ellipse cx="352" cy="336" rx="12" ry="6" transform="rotate(30 352 336)"/><ellipse cx="408" cy="336" rx="12" ry="6" transform="rotate(-30 408 336)"/><ellipse cx="352" cy="366" rx="12" ry="6" transform="rotate(-30 352 366)"/><ellipse cx="408" cy="366" rx="12" ry="6" transform="rotate(30 408 366)"/></g>
""")

add("food", "tomato", f"""
<path d="M256 140 C390 130 460 210 450 300 C440 400 360 450 256 450 C152 450 72 400 62 300 C52 210 122 130 256 140 Z" fill="#FF6B6B"/>
{shadow("M380 160 C440 210 470 300 420 380 C380 440 300 452 256 450 C380 420 430 330 410 250 C402 210 396 180 380 160 Z", "#D94F4F")}
<path d="M256 150 L200 110 L236 160 L176 170 L240 176 L224 220 L262 180 L300 214 L282 172 L340 166 L280 156 L310 110 Z" fill="#7BD389"/>
<path d="M256 150 L262 90" fill="none" stroke="#55B368" stroke-width="12"/>
{shine("M140 240 Q150 200 190 186", 14)}
""")

add("food", "biscuit", f"""
<circle cx="256" cy="256" r="190" fill="#E0A982"/>
{shadow("M390 120 Q470 250 390 390 Q330 446 256 446 Q400 400 420 270 Q420 180 390 120 Z", "#BE8A62")}
<circle cx="256" cy="256" r="160" fill="none" stroke="#BE8A62" stroke-width="5" stroke-dasharray="1 30"/>
<g fill="#BE8A62" stroke="none"><circle cx="200" cy="200" r="10"/><circle cx="312" cy="200" r="10"/><circle cx="256" cy="256" r="10"/><circle cx="200" cy="312" r="10"/><circle cx="312" cy="312" r="10"/></g>
""")


def candy(x, y, c, d, rot):
    return (f'<g transform="rotate({rot} {x} {y})">'
            f'<path d="M{x - 60} {y} L{x - 110} {y - 36} L{x - 110} {y + 36} Z" fill="{c}"/>'
            f'<path d="M{x + 60} {y} L{x + 110} {y - 36} L{x + 110} {y + 36} Z" fill="{c}"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="66" ry="50" fill="{c}"/>'
            f'<path d="M{x - 30} {y - 30} L{x + 10} {y + 40} M{x + 10} {y - 40} L{x + 44} {y + 20}" fill="none" stroke="{d}" stroke-width="12"/></g>')


add("food", "sweets", candy(170, 170, "#FF6B6B", "#FFFFFF", -20) + candy(340, 230, "#5BC0EB", "#FFFFFF", 25) + candy(220, 360, "#FFC93C", "#FF9F1C", -5))

add("food", "chips", f"""
<g fill="#FFC93C">
<path d="M140 150 Q200 110 250 160 Q230 230 160 220 Q110 200 140 150 Z"/>
<path d="M270 130 Q340 110 370 170 Q330 230 270 200 Q250 160 270 130 Z"/>
<path d="M200 210 Q270 190 300 250 Q260 300 200 280 Q180 240 200 210 Z"/>
<path d="M310 210 Q380 210 390 270 Q340 300 300 270 Q296 236 310 210 Z"/>
</g>
<g fill="#E6A800" stroke="none"><circle cx="190" cy="170" r="7"/><circle cx="320" cy="160" r="7"/><circle cx="250" cy="240" r="7"/><circle cx="350" cy="250" r="7"/></g>
<path d="M60 260 Q256 300 452 260 Q440 450 256 450 Q72 450 60 260 Z" fill="#5BC0EB"/>
<path d="M60 260 Q256 230 452 260 Q256 300 60 260 Z" fill="#3A9BC9"/>
<path d="M110 340 Q256 370 402 340" fill="none" stroke="#FFFFFF" stroke-width="10"/>
""")

add("food", "pizza_slice", f"""
<path d="M256 470 L80 120 Q256 60 432 120 Z" fill="#FFC93C"/>
<path d="M80 120 Q256 60 432 120 L410 76 Q256 20 102 76 Z" fill="#E0A982"/>
<path d="M150 210 Q170 250 140 270 M330 220 Q320 260 350 250" fill="none" stroke="#E6A800" stroke-width="8"/>
<g fill="#FF6B6B"><circle cx="200" cy="170" r="30"/><circle cx="310" cy="160" r="30"/><circle cx="250" cy="260" r="28"/><circle cx="260" cy="370" r="20"/></g>
<g fill="#55B368" stroke="none"><circle cx="300" cy="300" r="8"/><circle cx="180" cy="240" r="8"/><circle cx="230" cy="320" r="7"/></g>
""")

HEART = "M256 450 C150 380 60 300 60 200 C60 130 116 80 180 80 C216 80 244 100 256 130 C268 100 296 80 332 80 C396 80 452 130 452 200 C452 300 362 380 256 450 Z"
add("food", "heart_cookie", f"""
<path d="{HEART}" fill="#E0A982"/>
<path d="M256 410 C170 350 100 290 100 206 C100 150 140 116 186 116 C216 116 240 134 256 164 C272 134 296 116 326 116 C372 116 412 150 412 206 C412 290 342 350 256 410 Z" fill="#F15BB5" stroke="none"/>
<g fill="#FFFFFF" stroke="none"><circle cx="190" cy="200" r="8"/><circle cx="300" cy="190" r="8"/><circle cx="250" cy="280" r="8"/><circle cx="320" cy="270" r="8"/><circle cx="180" cy="280" r="8"/></g>
""")

# ---------------------------------------------------------------- vehicles

WHEELS = '<circle cx="{a}" cy="380" r="46" fill="#2B2D42"/><circle cx="{a}" cy="380" r="18" fill="#9AA0A6"/><circle cx="{b}" cy="380" r="46" fill="#2B2D42"/><circle cx="{b}" cy="380" r="18" fill="#9AA0A6"/>'

add("vehicles", "van", f"""
<path d="M50 160 Q50 120 90 120 L340 120 Q370 120 390 150 L450 240 Q462 260 462 290 L462 340 Q462 370 432 370 L80 370 Q50 370 50 340 Z" fill="#5BC0EB"/>
{shadow("M50 310 L462 310 L462 340 Q462 370 432 370 L80 370 Q50 370 50 340 Z", "#3A9BC9")}
<rect x="80" y="150" width="110" height="80" rx="12" fill="#FFF8E7"/><rect x="210" y="150" width="110" height="80" rx="12" fill="#FFF8E7"/>
<path d="M340 150 L380 150 L432 240 L340 240 Z" fill="#FFF8E7"/>
<path d="M330 150 L330 360" fill="none" stroke-width="5"/>
<rect x="436" y="280" width="26" height="20" rx="6" fill="#FFC93C"/>
{WHEELS.format(a=140, b=380)}
""")

add("vehicles", "jeep", f"""
<rect x="370" y="210" width="40" height="110" rx="10" fill="#7F5233"/>
<path d="M110 150 L110 230 M300 150 L300 230 M110 150 L300 150" fill="none" stroke-width="14"/>
<path d="M60 230 L440 230 Q470 230 470 260 L470 330 Q470 360 440 360 L70 360 Q40 360 40 330 L40 250 Q40 230 60 230 Z" fill="#55B368"/>
<path d="M300 230 L330 150 L350 150 L330 230" fill="#FFF8E7"/>
<rect x="440" y="260" width="30" height="24" rx="8" fill="#FFC93C"/>
<path d="M150 250 L150 340" fill="none" stroke-width="5"/>
<circle cx="36" cy="290" r="44" fill="#2B2D42"/><circle cx="36" cy="290" r="16" fill="#9AA0A6"/>
{WHEELS.format(a=140, b=380)}
""")

add("vehicles", "ambulance", f"""
<path d="M50 140 Q50 110 80 110 L320 110 L320 370 L80 370 Q50 370 50 340 Z" fill="#FFFFFF"/>
<path d="M320 170 L400 170 Q420 170 432 190 L462 250 L462 340 Q462 370 432 370 L320 370 Z" fill="#FFFFFF"/>
<path d="M50 300 L462 300 L462 320 L50 320 Z" fill="#FF6B6B"/>
<path d="M160 160 L210 160 L210 200 L250 200 L250 250 L210 250 L210 290 L160 290 L160 250 L120 250 L120 200 L160 200 Z" fill="#FF6B6B"/>
<path d="M340 190 L400 190 L436 250 L340 250 Z" fill="#5BC0EB"/>
<rect x="150" y="76" width="60" height="34" rx="10" fill="#5BC0EB"/>
<path d="M134 70 L118 54 M226 70 L242 54 M180 62 L180 40" fill="none" stroke="#5BC0EB" stroke-width="6"/>
{WHEELS.format(a=140, b=380)}
""")

add("vehicles", "auto_rickshaw", f"""
<path d="M110 120 Q110 90 140 90 L360 90 Q390 90 396 120 L410 200 L100 200 Z" fill="#FFC93C"/>
<path d="M100 200 L100 330 Q100 360 130 360 L430 360 Q460 360 456 330 L440 250 Q430 200 400 200 Z" fill="#7BD389"/>
{shadow("M100 300 L452 300 L456 330 Q460 360 430 360 L130 360 Q100 360 100 330 Z", "#55B368")}
<path d="M300 200 L300 120 L380 120 L400 200" fill="#FFF8E7"/>
<path d="M130 120 L130 200" fill="none" stroke-width="5"/>
<rect x="140" y="230" width="120" height="60" rx="14" fill="#2B2D42"/>
<rect x="444" y="250" width="24" height="24" rx="8" fill="#FFC93C"/>
<circle cx="170" cy="380" r="46" fill="#2B2D42"/><circle cx="170" cy="380" r="18" fill="#9AA0A6"/>
<circle cx="420" cy="380" r="40" fill="#2B2D42"/><circle cx="420" cy="380" r="16" fill="#9AA0A6"/>
""")

# ---------------------------------------------------------------- home

add("home", "saucer", f"""
<ellipse cx="256" cy="300" rx="220" ry="90" fill="#FFFFFF"/>
<ellipse cx="256" cy="290" rx="120" ry="44" fill="#FFF8E7"/>
<path d="M60 320 Q256 420 452 320" fill="none" stroke="#5BC0EB" stroke-width="12"/>
<path d="M120 380 Q256 420 392 380 L360 420 Q256 440 152 420 Z" fill="#EBDFC0"/>
""")

add("home", "stove", f"""
<rect x="40" y="260" width="432" height="170" rx="20" fill="#9AA0A6"/>
{shadow("M40 380 L472 380 L472 410 Q472 430 452 430 L60 430 Q40 430 40 410 Z", "#7B8087")}
<rect x="40" y="230" width="432" height="50" rx="14" fill="#2B2D42"/>
<g fill="#FF9F1C"><path d="M110 236 Q120 190 140 170 Q140 200 160 210 Q180 190 180 160 Q210 200 200 236 Z"/><path d="M312 236 Q322 190 342 170 Q342 200 362 210 Q382 190 382 160 Q412 200 402 236 Z"/></g>
<g fill="#FFC93C" stroke="none"><path d="M136 234 Q146 210 156 200 Q166 220 178 234 Z"/><path d="M338 234 Q348 210 358 200 Q368 220 380 234 Z"/></g>
<circle cx="130" cy="340" r="26" fill="#FFF8E7"/><circle cx="256" cy="340" r="26" fill="#FFF8E7"/><circle cx="382" cy="340" r="26" fill="#FFF8E7"/>
<path d="M130 340 L130 322 M256 340 L256 322 M382 340 L382 322" fill="none" stroke-width="6"/>
""")

add("home", "iron", f"""
<path d="M60 360 Q80 200 260 170 L420 170 Q450 170 452 200 L460 360 Z" fill="#5BC0EB"/>
{shadow("M380 170 L420 170 Q450 170 452 200 L460 360 L400 360 Z", "#3A9BC9")}
<path d="M40 360 L470 360 Q480 400 440 400 L60 400 Q30 400 40 360 Z" fill="#9AA0A6"/>
<path d="M210 170 Q220 90 300 90 L400 90 Q430 90 430 120 L430 170 L380 170 L380 140 L280 140 Q262 140 262 170 Z" fill="#2B2D42"/>
<circle cx="300" cy="270" r="22" fill="#FF6B6B"/>
""")

BULB = '<path d="M{x} {y} L{x} {y2}" fill="none" stroke-width="5"/><rect x="{rx}" y="{y2}" width="24" height="18" rx="4" fill="#9AA0A6"/><path d="M{x} {y3} C{l} {y4} {l} {y5} {x} {y6} C{r} {y5} {r} {y4} {x} {y3} Z" fill="{c}"/>'


def bulbs():
    out = ['<path d="M20 140 Q90 210 160 160 Q230 110 300 170 Q370 230 440 160 Q470 130 492 140" fill="none" stroke="#55B368" stroke-width="8"/>']
    pts = [(60, 176, "#FF6B6B"), (130, 172, "#FFC93C"), (200, 140, "#5BC0EB"), (270, 150, "#7BD389"), (340, 196, "#F15BB5"), (410, 182, "#FF9F1C")]
    for x, y, c in pts:
        out.append(BULB.format(x=x, y=y, y2=y + 20, rx=x - 12, y3=y + 34, y4=y + 70, y5=y + 120, y6=y + 130, l=x - 46, r=x + 46, c=c))
    return "\n".join(out)


add("home", "lights", bulbs() + '\n<g fill="#FFFFFF" stroke="none"><circle cx="48" cy="250" r="8"/><circle cx="118" cy="246" r="8"/><circle cx="188" cy="214" r="8"/><circle cx="258" cy="224" r="8"/><circle cx="328" cy="270" r="8"/><circle cx="398" cy="256" r="8"/></g>')

add("home", "table", f"""
<rect x="80" y="240" width="40" height="220" rx="10" fill="#A9714B"/><rect x="392" y="240" width="40" height="220" rx="10" fill="#A9714B"/>
<rect x="140" y="240" width="30" height="170" rx="10" fill="#7F5233"/><rect x="342" y="240" width="30" height="170" rx="10" fill="#7F5233"/>
<path d="M60 200 L452 200 L452 250 L60 250 Z" fill="#A9714B"/>
<path d="M100 150 L412 150 L452 200 L60 200 Z" fill="#E0A982"/>
""")

add("home", "jug", f"""
<path d="M350 170 Q440 170 440 260 Q440 340 350 350" fill="none" stroke="#2B2D42" stroke-width="44"/>
<path d="M350 170 Q440 170 440 260 Q440 340 350 350" fill="none" stroke="#5BC0EB" stroke-width="32"/>
<path d="M140 100 L120 60 L200 90 L360 90 Q370 90 370 110 L380 430 Q380 460 350 460 L160 460 Q130 460 130 430 L140 120 Z" fill="#5BC0EB"/>
{shadow("M300 100 L360 90 Q370 90 370 110 L380 430 Q380 460 350 460 L310 460 Z", "#3A9BC9")}
<path d="M140 200 L370 200" fill="none" stroke="#FFFFFF" stroke-width="10"/>
<path d="M150 240 Q256 260 372 240" fill="none" stroke="#FFF8E7" stroke-width="5"/>
""")

add("home", "cap", f"""
<path d="M90 300 Q90 130 256 130 Q422 130 422 300 Z" fill="#FF6B6B"/>
{shadow("M300 140 Q422 160 422 300 L360 300 Q370 200 300 140 Z", "#D94F4F")}
<path d="M90 300 L422 300 Q470 310 480 340 Q420 360 300 340 L90 330 Z" fill="#FF6B6B"/>
<path d="M256 130 L256 300 M170 150 Q190 220 180 300 M342 150 Q322 220 332 300" fill="none" stroke="#D94F4F" stroke-width="5"/>
<circle cx="256" cy="126" r="14" fill="#D94F4F"/>
""")

add("home", "key", f"""
<circle cx="150" cy="256" r="100" fill="#FFC93C"/>
{shadow("M220 190 Q260 260 210 330 Q180 350 150 356 Q230 320 230 256 Q230 220 220 190 Z", "#E6A800")}
<circle cx="150" cy="256" r="40" fill="#FFF8E7"/>
<path d="M246 230 L450 230 L450 282 L410 282 L410 330 L370 330 L370 282 L340 282 L340 312 L300 312 L300 282 L246 282 Z" fill="#FFC93C"/>
""")

add("home", "lamp", f"""
<ellipse cx="256" cy="450" rx="130" ry="30" fill="#A9714B"/>
<rect x="240" y="260" width="32" height="190" rx="10" fill="#A9714B"/>
<path d="M170 80 L342 80 L420 280 L92 280 Z" fill="#FFC93C"/>
{shadow("M300 80 L342 80 L420 280 L360 280 Z", "#E6A800")}
<path d="M120 220 L392 220" fill="none" stroke="#FF9F1C" stroke-width="10"/>
<path d="M330 330 L330 380" fill="none" stroke-width="5"/><circle cx="330" cy="390" r="10" fill="#9AA0A6"/>
""")

add("home", "pen", f"""
<g transform="rotate(-40 256 256)">
<rect x="210" y="60" width="92" height="330" rx="20" fill="#5BC0EB"/>
<rect x="210" y="60" width="92" height="120" rx="20" fill="#3A9BC9"/>
<path d="M290 80 L320 80 L320 220 L300 230" fill="none" stroke="#9AA0A6" stroke-width="10"/>
<path d="M210 380 L302 380 L256 470 Z" fill="#FFF8E7"/>
<path d="M240 440 L272 440 L256 470 Z" fill="#2B2D42"/>
</g>
""")

QUILT = []
cols = ["#FF6B6B", "#FFC93C", "#5BC0EB", "#7BD389", "#F15BB5", "#FF9F1C"]
for r in range(3):
    for c in range(4):
        QUILT.append(f'<rect x="{70 + c * 93}" y="{120 + r * 93}" width="93" height="93" fill="{cols[(r * 2 + c) % 6]}" stroke-width="4"/>')
add("home", "quilt", f"""
<rect x="60" y="110" width="392" height="300" rx="24" fill="#FFF8E7"/>
{"".join(QUILT)}
<rect x="60" y="110" width="392" height="300" rx="24" fill="none"/>
<path d="M60 410 Q256 470 452 410 L452 440 Q256 500 60 440 Z" fill="#9B5DE5"/>
""")

add("home", "shirt", f"""
<path d="M180 70 L120 90 L30 170 L90 250 L140 210 L140 460 L372 460 L372 210 L422 250 L482 170 L392 90 L332 70 Q256 120 180 70 Z" fill="#5BC0EB"/>
{shadow("M330 100 L372 120 L372 460 L320 460 Z", "#3A9BC9")}
<path d="M180 70 L220 150 L256 110 L292 150 L332 70" fill="#FFFFFF"/>
<path d="M256 110 L256 460" fill="none" stroke-width="5"/>
<g fill="#FFF8E7"><circle cx="276" cy="190" r="9"/><circle cx="276" cy="260" r="9"/><circle cx="276" cy="330" r="9"/><circle cx="276" cy="400" r="9"/></g>
<rect x="170" y="230" width="60" height="50" rx="8" fill="#3A9BC9"/>
""")

add("home", "raincoat", f"""
<path d="M256 40 Q340 40 360 120 L380 150 L460 260 L410 300 L380 270 L390 470 L122 470 L132 270 L102 300 L52 260 L132 150 L152 120 Q172 40 256 40 Z" fill="#FFC93C"/>
{shadow("M330 150 L380 150 L390 470 L340 470 Z", "#E6A800")}
<path d="M190 130 Q190 80 256 80 Q322 80 322 130 Q256 160 190 130 Z" fill="#E6A800"/>
<path d="M256 150 L256 470" fill="none" stroke-width="5"/>
<g fill="#FF6B6B"><circle cx="280" cy="210" r="11"/><circle cx="280" cy="290" r="11"/><circle cx="280" cy="370" r="11"/></g>
<path d="M150 330 L230 330" fill="none" stroke-width="5"/><path d="M290 330 L370 330" fill="none" stroke-width="5"/>
""")

add("home", "window", f"""
<rect x="70" y="60" width="372" height="380" rx="16" fill="#FFFFFF"/>
<rect x="100" y="90" width="312" height="320" fill="#5BC0EB"/>
<circle cx="340" cy="160" r="40" fill="#FFC93C"/>
<path d="M120 260 Q150 230 190 250 Q220 230 250 260 Z" fill="#FFFFFF" stroke-width="4"/>
<path d="M256 90 L256 410 M100 250 L412 250" fill="none" stroke="#FFFFFF" stroke-width="20"/>
<path d="M256 90 L256 410 M100 250 L412 250" fill="none" stroke-width="4"/>
<path d="M50 50 Q120 220 70 460 L40 460 L40 50 Z" fill="#FF6B6B"/><path d="M462 50 Q392 220 442 460 L472 460 L472 50 Z" fill="#FF6B6B"/>
<rect x="30" y="30" width="452" height="30" rx="10" fill="#A9714B"/>
<rect x="50" y="440" width="412" height="30" rx="8" fill="#A9714B"/>
""")

add("home", "watch", f"""
<rect x="196" y="30" width="120" height="452" rx="30" fill="#A9714B"/>
<path d="M216 80 L296 80 M216 120 L296 120 M216 390 L296 390 M216 430 L296 430" fill="none" stroke="#7F5233" stroke-width="6"/>
<circle cx="256" cy="256" r="120" fill="#9AA0A6"/>
<circle cx="256" cy="256" r="96" fill="#FFFFFF"/>
<g fill="#2B2D42" stroke="none"><circle cx="256" cy="180" r="7"/><circle cx="332" cy="256" r="7"/><circle cx="256" cy="332" r="7"/><circle cx="180" cy="256" r="7"/></g>
<path d="M256 256 L256 196 M256 256 L300 280" fill="none" stroke-width="10"/>
<circle cx="256" cy="256" r="10" fill="#FF6B6B"/>
<rect x="374" y="240" width="20" height="32" rx="6" fill="#9AA0A6"/>
""")

add("home", "door", f"""
<rect x="110" y="40" width="292" height="440" rx="20" fill="#A9714B"/>
{shadow("M340 40 L382 40 Q402 40 402 60 L402 480 L340 480 Z", "#7F5233")}
<rect x="150" y="80" width="212" height="150" rx="12" fill="#7F5233"/>
<rect x="150" y="270" width="212" height="170" rx="12" fill="#7F5233"/>
<circle cx="350" cy="260" r="20" fill="#FFC93C"/>
<rect x="60" y="470" width="392" height="22" rx="8" fill="#9AA0A6"/>
""")

add("home", "ribbon", f"""
<path d="M236 270 L160 470 L200 440 L230 480 L262 290 Z" fill="#F15BB5"/>
<path d="M276 270 L352 470 L312 440 L282 480 L250 290 Z" fill="#F15BB5"/>
<path d="M240 240 C160 140 60 140 70 220 C76 290 170 300 240 270 Z" fill="#F15BB5"/>
<path d="M272 240 C352 140 452 140 442 220 C436 290 342 300 272 270 Z" fill="#F15BB5"/>
<path d="M236 248 C190 200 130 190 120 220 M276 248 C322 200 382 190 392 220" fill="none" stroke="#CC3F93" stroke-width="6"/>
<rect x="222" y="222" width="68" height="70" rx="20" fill="#CC3F93"/>
""")

add("home", "sweater", f"""
<path d="M190 70 L120 90 L40 200 L60 400 L130 400 L140 260 L140 440 L372 440 L372 260 L382 400 L452 400 L472 200 L392 90 L322 70 Q256 110 190 70 Z" fill="#FF6B6B"/>
{shadow("M330 90 L372 110 L372 440 L330 440 Z", "#D94F4F")}
<path d="M190 70 Q256 130 322 70" fill="none" stroke="#D94F4F" stroke-width="16"/>
<path d="M140 410 L372 410 M60 380 L130 380 M382 380 L452 380" fill="none" stroke="#D94F4F" stroke-width="14"/>
<path d="M170 220 L200 250 L230 220 L260 250 L290 220 L320 250 L350 220" fill="none" stroke="#FFF8E7" stroke-width="10"/>
<path d="M170 290 L200 320 L230 290 L260 320 L290 290 L320 320 L350 290" fill="none" stroke="#FFF8E7" stroke-width="10"/>
""")

add("home", "frock", f"""
<path d="M200 60 L170 80 L180 180 L80 450 Q256 500 432 450 L332 180 L342 80 L312 60 Q256 110 200 60 Z" fill="#F15BB5"/>
{shadow("M300 180 L332 180 L432 450 Q400 462 360 470 Z", "#CC3F93")}
<path d="M180 180 L332 180" fill="none" stroke-width="5"/>
<path d="M176 190 L336 190" fill="none" stroke="#FFFFFF" stroke-width="16"/>
<g fill="#FFFFFF" stroke="none"><circle cx="190" cy="300" r="12"/><circle cx="260" cy="270" r="12"/><circle cx="320" cy="320" r="12"/><circle cx="160" cy="400" r="12"/><circle cx="250" cy="380" r="12"/><circle cx="350" cy="410" r="12"/></g>
<path d="M90 440 Q130 470 170 450 Q210 480 256 456 Q302 480 342 450 Q382 470 422 440" fill="none" stroke="#FFFFFF" stroke-width="10"/>
""")

add("home", "pyjamas", f"""
<path d="M90 60 L50 90 L20 220 L70 230 L90 140 L100 260 L230 260 L240 140 L260 230 L310 220 L280 90 L240 60 Q165 100 90 60 Z" fill="#5BC0EB"/>
<path d="M120 80 L120 250 M165 90 L165 258 M210 80 L210 250" fill="none" stroke="#FFFFFF" stroke-width="14"/>
<path d="M90 60 Q165 100 240 60" fill="none" stroke="#3A9BC9" stroke-width="12"/>
<path d="M290 230 L470 230 L490 480 L410 480 L380 330 L350 480 L270 480 Z" fill="#5BC0EB"/>
<path d="M320 240 L310 470 M380 240 L380 320 M440 240 L450 470" fill="none" stroke="#FFFFFF" stroke-width="14"/>
<path d="M290 250 L470 250" fill="none" stroke="#3A9BC9" stroke-width="10"/>
""")

ZIP_TEETH = "".join(f'<rect x="{x}" y="{240 if i % 2 else 256}" width="14" height="16" fill="#9AA0A6" stroke-width="3"/>' for i, x in enumerate(range(80, 350, 18)))
add("home", "zip", f"""
<rect x="50" y="140" width="412" height="260" rx="40" fill="#9B5DE5"/>
{shadow("M50 330 L462 330 L462 360 Q462 400 422 400 L90 400 Q50 400 50 360 Z", "#7A3FC2")}
<path d="M70 256 L440 256" fill="none" stroke-width="5"/>
{ZIP_TEETH}
<rect x="350" y="232" width="50" height="48" rx="10" fill="#9AA0A6"/>
<rect x="364" y="276" width="22" height="80" rx="10" fill="#9AA0A6"/>
<circle cx="375" cy="336" r="6" fill="#2B2D42" stroke="none"/>
""")

add("home", "yo_yo", f"""
<path d="M256 60 L256 250" fill="none" stroke-width="6"/>
<circle cx="256" cy="46" r="22" fill="none" stroke-width="8"/>
<circle cx="256" cy="330" r="150" fill="#FF6B6B"/>
{shadow("M360 220 Q430 330 360 440 Q320 476 256 480 Q380 430 390 330 Q390 260 360 220 Z", "#D94F4F")}
<circle cx="256" cy="330" r="90" fill="#FFC93C"/>
<circle cx="256" cy="330" r="30" fill="#FFF8E7"/>
{shine("M160 270 Q176 230 214 212", 14)}
""")

add("home", "heart_balloon", f"""
<path d="M256 380 Q230 440 270 500" fill="none" stroke-width="5"/>
<path d="M256 380 C170 320 80 250 80 170 C80 110 126 70 180 70 C216 70 244 90 256 120 C268 90 296 70 332 70 C386 70 432 110 432 170 C432 250 342 320 256 380 Z" fill="#FF6B6B"/>
{shadow("M380 90 C420 110 432 140 432 170 C432 250 342 320 256 380 C330 300 400 240 400 170 C400 130 392 110 380 90 Z", "#D94F4F")}
<path d="M240 372 L272 372 L264 392 L248 392 Z" fill="#D94F4F"/>
{shine("M140 170 Q144 124 186 108", 16)}
""")

# ---------------------------------------------------------------- music, nature, scenes

add("music", "violin", f"""
<path d="M420 470 L90 140" fill="none" stroke="#9AA0A6" stroke-width="10"/>
<path d="M90 140 L80 120" fill="none" stroke-width="12"/>
<g transform="rotate(30 256 290)">
<path d="M256 140 C190 140 170 190 190 230 C200 252 200 262 180 290 C140 340 160 450 256 450 C352 450 372 340 332 290 C312 262 312 252 322 230 C342 190 322 140 256 140 Z" fill="#A9714B"/>
<rect x="240" y="40" width="32" height="110" rx="10" fill="#5C3A21"/>
<circle cx="256" cy="36" r="20" fill="#5C3A21"/>
<path d="M248 70 L264 70 L264 380 L248 380 Z" fill="#2B2D42"/>
<path d="M216 300 Q206 320 220 340 M296 300 Q306 320 292 340" fill="none" stroke-width="6"/>
<rect x="226" y="390" width="60" height="18" rx="6" fill="#2B2D42"/>
</g>
""")

IGLOO_BLOCKS = '<path d="M80 380 L432 380 M96 320 L416 320 M130 262 L382 262 M186 210 L326 210 M200 380 L200 320 M300 380 L300 320 M150 320 L150 262 M256 320 L256 262 M360 320 L360 262 M210 262 L210 210 M300 262 L300 210" fill="none" stroke="#9AA0A6" stroke-width="5"/>'
add("nature", "igloo", f"""
<path d="M20 430 Q256 380 492 430 L492 492 L20 492 Z" fill="#FFFFFF"/>
<path d="M60 430 Q60 160 256 160 Q452 160 452 430 Z" fill="#FFFFFF"/>
{shadow("M352 190 Q452 250 452 430 L390 430 Q400 280 352 190 Z", "#EBDFC0")}
{IGLOO_BLOCKS}
<path d="M196 430 L196 350 Q196 300 256 300 Q316 300 316 350 L316 430 Z" fill="#2B2D42"/>
<g fill="#5BC0EB" stroke="none"><circle cx="80" cy="80" r="8"/><circle cx="420" cy="60" r="8"/><circle cx="340" cy="110" r="6"/><circle cx="150" cy="120" r="6"/></g>
""")

add("home", "house", f"""
<rect x="330" y="70" width="50" height="110" rx="6" fill="#A9714B"/>
<rect x="100" y="230" width="312" height="230" rx="8" fill="#FFF8E7"/>
{shadow("M352 230 L412 230 L412 460 L352 460 Z", "#EBDFC0")}
<path d="M256 60 L470 250 L42 250 Z" fill="#FF6B6B"/>
<rect x="216" y="320" width="80" height="140" rx="10" fill="#A9714B"/>
<circle cx="280" cy="392" r="8" fill="#FFC93C"/>
<rect x="130" y="290" width="62" height="62" rx="6" fill="#5BC0EB"/><path d="M161 290 L161 352 M130 321 L192 321" fill="none" stroke-width="4"/>
<rect x="320" y="290" width="62" height="62" rx="6" fill="#5BC0EB"/><path d="M351 290 L351 352 M320 321 L382 321" fill="none" stroke-width="4"/>
<path d="M60 470 L452 470" fill="none" stroke="#55B368" stroke-width="16"/>
""")

add("scenes", "road_sign", f"""
<rect x="238" y="250" width="36" height="230" rx="8" fill="#9AA0A6"/>
<path d="M256 40 L470 400 L42 400 Z" fill="#FF6B6B"/>
<path d="M256 120 L400 360 L112 360 Z" fill="#FFFFFF"/>
<rect x="236" y="180" width="40" height="110" rx="20" fill="#2B2D42"/>
<circle cx="256" cy="326" r="22" fill="#2B2D42"/>
""")

add("scenes", "up", f"""
<path d="M256 40 L440 240 L330 240 L330 470 L182 470 L182 240 L72 240 Z" fill="#7BD389"/>
{shadow("M300 240 L330 240 L330 470 L300 470 Z", "#55B368")}
<path d="M120 70 Q100 110 120 150" fill="none" stroke-width="5"/>
<ellipse cx="110" cy="50" rx="34" ry="40" fill="#FF6B6B"/>
<path d="M410 110 Q430 150 400 180" fill="none" stroke-width="5"/>
<ellipse cx="420" cy="80" rx="30" ry="36" fill="#FFC93C"/>
""")


if __name__ == "__main__":
    write(ART)
