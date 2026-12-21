"""Round 2b, part 2: people, routines, manners and feelings faces that the activities name."""
from lib import eye, smile, shadow
from batch5 import face
from batch7 import add, write, ART, HEART


def kid(skin, hair, shirt, hairstyle="short", mouth=None, brows="", eyes=None, top="", cheeks=True):
    """Head-and-shoulders child, like batch4.person but with a choice of face."""
    back = front = ""
    if hairstyle == "short":
        front = f'<path d="M158 190 Q150 80 256 76 Q362 80 354 190 Q320 140 256 146 Q192 140 158 190 Z" fill="{hair}"/>'
    elif hairstyle == "long":
        back = f'<path d="M140 200 Q120 60 256 60 Q392 60 372 200 L384 360 L128 360 Z" fill="{hair}"/>'
        front = f'<path d="M158 190 Q170 110 256 110 Q342 110 354 190 Q310 150 256 156 Q200 150 158 190 Z" fill="{hair}"/>'
    elif hairstyle == "curly":
        back = f'<g fill="{hair}"><circle cx="160" cy="150" r="50"/><circle cx="210" cy="96" r="54"/><circle cx="302" cy="96" r="54"/><circle cx="352" cy="150" r="50"/><circle cx="256" cy="84" r="54"/></g>'
    elif hairstyle == "bun":
        back = f'<circle cx="256" cy="62" r="46" fill="{hair}"/>'
        front = f'<path d="M158 190 Q150 90 256 88 Q362 90 354 190 Q320 144 256 150 Q192 144 158 190 Z" fill="{hair}"/>'
    c = '<circle cx="188" cy="270" r="12" fill="#FF6B6B" stroke="none"/><circle cx="324" cy="270" r="12" fill="#FF6B6B" stroke="none"/>' if cheeks else ""
    return f"""
{back}
<path d="M70 500 Q70 370 256 360 Q442 370 442 500 Z" fill="{shirt}"/>
<rect x="216" y="320" width="80" height="60" rx="20" fill="{skin}"/>
<ellipse cx="256" cy="230" rx="102" ry="110" fill="{skin}"/>
<ellipse cx="154" cy="236" rx="18" ry="26" fill="{skin}"/><ellipse cx="358" cy="236" rx="18" ry="26" fill="{skin}"/>
{front}
{eyes if eyes is not None else eye(214, 232, 12) + eye(298, 232, 12)}
{brows}
{mouth if mouth is not None else smile(256, 284, 44)}
{c}
{top}
"""


def hand(x, y, skin, r=34):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{skin}"/>'


def arm(points, skin, w=30):
    return (f'<path d="{points}" fill="none" stroke="#2B2D42" stroke-width="{w + 12}"/>'
            f'<path d="{points}" fill="none" stroke="{skin}" stroke-width="{w}"/>')


CLOSED = '<path d="M200 234 Q214 222 228 234 M284 234 Q298 222 312 234" fill="none" stroke-width="6"/>'

# ---------------------------------------------------------------- people and routines

add("people", "queen", kid("#F6D3B3", "#5C3A21", "#9B5DE5", "long", top="""
<path d="M170 130 L160 50 L210 90 L256 30 L302 90 L352 50 L342 130 Z" fill="#FFC93C"/>
<g fill="#FF6B6B" stroke-width="4"><circle cx="256" cy="100" r="12"/><circle cx="200" cy="112" r="9"/><circle cx="312" cy="112" r="9"/></g>
<path d="M150 420 Q256 460 362 420" fill="none" stroke="#FFC93C" stroke-width="12"/>
"""))

add("people", "eating_fruit", kid("#B9764E", "#2B2D42", "#7BD389", "curly",
    mouth='<ellipse cx="256" cy="290" rx="22" ry="18" fill="#D94F4F"/>', top=f"""
{arm("M380 500 L380 380 L346 330", "#B9764E")}
<path d="M336 250 C380 236 410 270 400 310 C392 350 356 360 336 340 C316 360 280 350 272 310 C262 270 292 236 336 250 Z" fill="#FF6B6B"/>
<path d="M336 250 L342 222" fill="none" stroke="#7F5233" stroke-width="8"/>
<path d="M344 230 Q370 210 384 230 Q364 244 344 230 Z" fill="#7BD389"/>
{hand(352, 350, "#B9764E")}
"""))

add("people", "drinking_water", kid("#F6D3B3", "#A9714B", "#FFC93C", "short",
    mouth='<ellipse cx="256" cy="292" rx="16" ry="12" fill="#D94F4F"/>', top=f"""
{arm("M370 500 L370 390 L320 340", "#F6D3B3")}
<path d="M272 250 L360 250 L350 380 L282 380 Z" fill="#FFFFFF"/>
<path d="M276 290 L356 290 L350 380 L282 380 Z" fill="#5BC0EB"/>
{hand(322, 372, "#F6D3B3")}
"""))

add("people", "brushing_teeth", kid("#8A5232", "#2B2D42", "#5BC0EB", "bun",
    mouth='<path d="M216 280 Q256 320 296 280 Z" fill="#FFFFFF"/>', top=f"""
<rect x="232" y="288" width="160" height="22" rx="10" fill="#F15BB5"/>
<rect x="210" y="276" width="40" height="26" rx="6" fill="#FFFFFF"/>
<g fill="#FFFFFF" stroke-width="4"><circle cx="196" cy="300" r="12"/><circle cx="214" cy="320" r="9"/><circle cx="186" cy="320" r="7"/></g>
{arm("M420 500 L420 380 L396 316", "#8A5232")}
{hand(394, 304, "#8A5232")}
"""))

add("people", "thank_you", kid("#E0A982", "#5C3A21", "#FF9F1C", "long", top=f"""
<rect x="166" y="380" width="180" height="120" rx="10" fill="#9B5DE5"/>
<rect x="166" y="370" width="180" height="40" rx="8" fill="#7A3FC2"/>
<path d="M256 370 L256 500" fill="none" stroke="#FFC93C" stroke-width="18"/>
<path d="M256 370 Q220 320 200 350 Q210 380 256 370 Q292 320 312 350 Q302 380 256 370 Z" fill="#FFC93C"/>
{hand(170, 440, "#E0A982")}{hand(342, 440, "#E0A982")}
<path d="{HEART}" fill="#F15BB5" transform="translate(380 60) scale(0.2)" stroke-width="20"/>
"""))

add("people", "sorry", kid("#F6D3B3", "#2B2D42", "#7BD389", "short",
    mouth='<path d="M226 296 Q256 276 286 296" fill="none" stroke-width="6"/>',
    brows='<path d="M190 210 L232 194 M322 210 L280 194" fill="none" stroke-width="6"/>', top=f"""
{arm("M150 500 L180 430 L232 410", "#F6D3B3")}{arm("M362 500 L332 430 L280 410", "#F6D3B3")}
{hand(240, 410, "#F6D3B3", 30)}{hand(272, 410, "#F6D3B3", 30)}
"""))

add("people", "asking", kid("#5C3A21", "#2B2D42", "#FF6B6B", "curly", top=f"""
{arm("M110 500 L96 360 L80 200", "#5C3A21")}
{hand(78, 180, "#5C3A21", 36)}
<path d="M390 40 Q470 40 470 100 Q470 160 400 160 L380 190 L376 154 Q330 140 330 100 Q330 40 390 40 Z" fill="#FFFFFF"/>
<path d="M378 82 Q380 62 400 62 Q422 62 422 82 Q422 98 400 106 L400 122" fill="none" stroke-width="10"/>
<circle cx="400" cy="142" r="7" fill="#2B2D42"/>
"""))

add("people", "bump", kid("#E0A982", "#A9714B", "#5BC0EB", "short",
    mouth='<path d="M230 290 Q256 276 282 290" fill="none" stroke-width="6"/>',
    eyes='<path d="M200 226 L228 238 M312 226 L284 238" fill="none" stroke-width="7"/>', top=f"""
<ellipse cx="300" cy="120" rx="30" ry="18" fill="#FF6B6B"/>
<path d="M360 60 L370 80 L392 82 L376 96 L382 118 L360 106 L340 118 L346 96 L330 82 L352 80 Z" fill="#FFC93C" stroke-width="4"/>
<path d="M420 120 L426 132 L440 134 L430 144 L434 158 L420 150 L406 158 L410 144 L400 134 L414 132 Z" fill="#FFC93C" stroke-width="4"/>
{arm("M150 500 L110 380 L150 210", "#E0A982")}
{hand(162, 190, "#E0A982")}
"""))

add("people", "sleeping", f"""
<rect x="40" y="170" width="40" height="290" rx="12" fill="#A9714B"/>
<rect x="432" y="270" width="40" height="190" rx="12" fill="#A9714B"/>
<rect x="60" y="330" width="392" height="80" rx="14" fill="#A9714B"/>
<ellipse cx="160" cy="300" rx="90" ry="44" fill="#FFFFFF"/>
<circle cx="170" cy="270" r="66" fill="#B9764E"/>
<path d="M110 250 Q120 200 180 204 Q230 210 236 260 Q200 230 150 240 Q120 246 110 250 Z" fill="#2B2D42"/>
<path d="M150 284 Q160 294 170 284 M190 284 Q200 294 210 284" fill="none" stroke-width="5"/>
<path d="M200 300 L452 300 L452 360 Q300 380 180 360 Q170 320 200 300 Z" fill="#9B5DE5"/>
<path d="M260 300 L260 366 M330 300 L330 372 M400 300 L400 368" fill="none" stroke="#7A3FC2" stroke-width="6"/>
<path d="M380 80 Q330 120 360 170 Q400 200 440 160 Q390 160 380 80 Z" fill="#FFC93C"/>
<path d="M290 120 L320 120 L290 150 L320 150 M250 170 L270 170 L250 190 L270 190" fill="none" stroke="#5BC0EB" stroke-width="7"/>
""")

add("home", "bath", f"""
<rect x="100" y="400" width="30" height="60" rx="8" fill="#9AA0A6"/><rect x="382" y="400" width="30" height="60" rx="8" fill="#9AA0A6"/>
<circle cx="256" cy="210" r="80" fill="#F6D3B3"/>
<path d="M180 190 Q190 120 256 126 Q322 120 332 190 Q300 160 256 164 Q212 160 180 190 Z" fill="#5C3A21"/>
{eye(226, 214, 11)}{eye(286, 214, 11)}
{smile(256, 248, 40)}
{arm("M190 280 L130 220 L110 160", "#F6D3B3", 26)}{arm("M322 280 L382 220 L402 160", "#F6D3B3", 26)}
<g fill="#FFFFFF"><circle cx="160" cy="290" r="40"/><circle cx="220" cy="280" r="34"/><circle cx="300" cy="284" r="38"/><circle cx="360" cy="294" r="34"/><circle cx="110" cy="150" r="14"/><circle cx="410" cy="120" r="16"/><circle cx="380" cy="80" r="10"/></g>
<path d="M50 300 L462 300 L440 400 Q430 420 400 420 L112 420 Q82 420 72 400 Z" fill="#5BC0EB"/>
<path d="M40 290 L472 290 L472 312 L40 312 Z" fill="#FFFFFF"/>
<path d="M390 270 Q390 236 420 236 Q446 236 446 262 L462 262 L446 274 Q450 300 420 300 L396 300 Z" fill="#FFC93C" stroke-width="5"/>
""")

add("people", "tidying_toys", f"""
<rect x="230" y="280" width="250" height="190" rx="14" fill="#FF6B6B"/>
{shadow("M420 280 L466 280 Q480 280 480 294 L480 456 Q480 470 466 470 L420 470 Z", "#D94F4F")}
<circle cx="300" cy="270" r="44" fill="#5BC0EB"/>
<rect x="356" y="220" width="70" height="70" rx="8" fill="#FFC93C"/>
<path d="M230 300 L480 300" fill="none" stroke-width="5"/>
<rect x="210" y="270" width="290" height="34" rx="10" fill="#FF6B6B"/>
<circle cx="130" cy="170" r="62" fill="#E0A982"/>
<path d="M70 160 Q76 100 130 104 Q184 100 192 160 Q160 140 130 142 Q100 140 70 160 Z" fill="#2B2D42"/>
{eye(112, 174, 9)}{eye(152, 174, 9)}
{smile(132, 198, 28)}
<rect x="80" y="232" width="100" height="140" rx="30" fill="#7BD389"/>
<rect x="88" y="360" width="34" height="100" rx="14" fill="#5BC0EB"/><rect x="138" y="360" width="34" height="100" rx="14" fill="#5BC0EB"/>
{arm("M170 260 L230 220", "#E0A982", 24)}
<rect x="222" y="170" width="56" height="56" rx="8" fill="#9B5DE5"/>
{hand(232, 222, "#E0A982", 22)}
""")


def figure(cx, top, s, skin, hair, shirt, legs, arm_out=None):
    """A simple standing person; s scales the whole figure, arm_out = side whose arm reaches out."""
    r = round(44 * s)
    hy = top + r
    by = hy + r - round(4 * s)
    bw = round(100 * s)
    bh = round(150 * s)
    lw = round(36 * s)
    lh = round(130 * s)
    parts = []
    reach = {"left": f"M{cx - bw // 2 + 6} {by + 20} L{cx - bw // 2 - round(60 * s)} {by + round(110 * s)}",
             "right": f"M{cx + bw // 2 - 6} {by + 20} L{cx + bw // 2 + round(60 * s)} {by + round(110 * s)}"}
    for side in ("left", "right"):
        if side == arm_out:
            parts.append(arm(reach[side], skin, round(24 * s)))
        else:
            x = cx - bw // 2 - 4 if side == "left" else cx + bw // 2 + 4
            parts.append(arm(f"M{x} {by + 20} L{x} {by + round(120 * s)}", skin, round(24 * s)))
    return f"""
<rect x="{cx - bw // 2 + 8}" y="{by + bh - 20}" width="{lw}" height="{lh}" rx="{lw // 2}" fill="{legs}"/>
<rect x="{cx + bw // 2 - 8 - lw}" y="{by + bh - 20}" width="{lw}" height="{lh}" rx="{lw // 2}" fill="{legs}"/>
{"".join(parts)}
<rect x="{cx - bw // 2}" y="{by}" width="{bw}" height="{bh}" rx="{round(30 * s)}" fill="{shirt}"/>
<circle cx="{cx}" cy="{hy}" r="{r}" fill="{skin}"/>
<path d="M{cx - r} {hy - 4} Q{cx - r} {top - 6} {cx} {top - 4} Q{cx + r} {top - 6} {cx + r} {hy - 4} Q{cx} {hy - r // 2} {cx - r} {hy - 4} Z" fill="{hair}"/>
{eye(cx - r // 3, hy + 4, max(6, round(9 * s)))}{eye(cx + r // 3, hy + 4, max(6, round(9 * s)))}
{smile(cx, hy + r // 2, max(16, round(26 * s)))}
"""


add("people", "holding_hands_on_the_road", f"""
<rect x="0" y="400" width="512" height="112" fill="#9AA0A6" stroke="none"/>
<g fill="#FFFFFF" stroke="none"><rect x="30" y="420" width="60" height="70" rx="6"/><rect x="130" y="420" width="60" height="70" rx="6"/><rect x="230" y="420" width="60" height="70" rx="6"/><rect x="330" y="420" width="60" height="70" rx="6"/><rect x="430" y="420" width="60" height="70" rx="6"/></g>
{figure(170, 40, 1, "#8A5232", "#2B2D42", "#5BC0EB", "#3A9BC9", arm_out="right")}
{figure(340, 180, 0.7, "#8A5232", "#2B2D42", "#FFC93C", "#FF6B6B", arm_out="left")}
{hand(272, 262, "#8A5232", 22)}
""")

add("people", "rub", f"""
<path d="M90 430 L140 300 Q160 250 220 250 L330 250 Q370 250 370 290 Q370 320 330 320 L250 320" fill="#F6D3B3"/>
<path d="M420 430 L372 300 Q352 250 292 260 L190 280 Q150 290 156 326 Q164 352 200 346 L270 334" fill="#E0A982"/>
<g fill="#FFFFFF"><circle cx="140" cy="220" r="36"/><circle cx="210" cy="190" r="28"/><circle cx="290" cy="200" r="40"/><circle cx="370" cy="230" r="30"/><circle cx="250" cy="130" r="20"/><circle cx="350" cy="140" r="16"/><circle cx="170" cy="130" r="14"/></g>
<rect x="190" y="420" width="140" height="70" rx="26" fill="#F15BB5"/>
""")

add("people", "rinse", f"""
<rect x="60" y="40" width="240" height="60" rx="20" fill="#9AA0A6"/>
<path d="M240 100 L240 140 L300 140 L300 100" fill="#9AA0A6"/>
<rect x="130" y="20" width="60" height="30" rx="10" fill="#7B8087"/>
<path d="M244 140 L296 140 L300 330 L240 330 Z" fill="#5BC0EB"/>
<path d="M150 400 Q140 300 230 290 L240 330 L250 300 Q256 280 280 300 L300 330 L300 296 Q380 290 370 400 Q256 440 150 400 Z" fill="#F6D3B3"/>
<g fill="#5BC0EB"><circle cx="200" cy="440" r="12"/><circle cx="256" cy="460" r="14"/><circle cx="320" cy="440" r="12"/><circle cx="160" cy="470" r="9"/><circle cx="360" cy="470" r="9"/></g>
""")

# ---------------------------------------------------------------- feelings faces

add("feelings", "smiling", face(smile(256, 320, 150).replace('stroke-width="5"', 'stroke-width="10"'),
    extra='<circle cx="130" cy="290" r="20" fill="#FF6B6B" stroke="none"/><circle cx="382" cy="290" r="20" fill="#FF6B6B" stroke="none"/>'))
add("feelings", "laughing", face('<path d="M140 290 Q256 470 372 290 Z" fill="#2B2D42"/><path d="M200 380 Q256 350 312 380 Q290 410 256 414 Q222 410 200 380 Z" fill="#FF6B6B" stroke="none"/>',
    eyes='<path d="M160 230 Q190 190 220 230 M292 230 Q322 190 352 230" fill="none" stroke-width="10"/>',
    extra='<circle cx="124" cy="300" r="20" fill="#FF6B6B" stroke="none"/><circle cx="388" cy="300" r="20" fill="#FF6B6B" stroke="none"/>'))
add("feelings", "crying", face('<path d="M196 390 Q256 320 316 390 Q256 370 196 390 Z" fill="#2B2D42"/>',
    eyes='<path d="M160 220 Q190 250 220 220 M292 220 Q322 250 352 220" fill="none" stroke-width="10"/>',
    brows='<path d="M150 180 L220 160 M362 180 L292 160" fill="none" stroke-width="8"/>',
    extra='<path d="M180 250 Q170 320 190 380 L170 380 Q150 320 166 250 Z M332 250 Q342 320 322 380 L342 380 Q362 320 346 250 Z" fill="#5BC0EB"/>'))
add("feelings", "frowning", face('<path d="M196 370 Q256 330 316 370" fill="none" stroke-width="10"/>',
    brows='<path d="M150 186 L226 200 M362 186 L286 200" fill="none" stroke-width="10"/>'))
add("feelings", "sleepy", face('<ellipse cx="256" cy="360" rx="26" ry="30" fill="#2B2D42"/>',
    eyes='<path d="M162 232 Q190 250 218 232 M294 232 Q322 250 350 232" fill="none" stroke-width="10"/>',
    extra='<path d="M380 80 L430 80 L380 130 L430 130 M440 30 L470 30 L440 60 L470 60" fill="none" stroke="#5BC0EB" stroke-width="10"/>'))
add("feelings", "excited", face('<path d="M170 300 Q256 440 342 300 Z" fill="#2B2D42"/><path d="M210 370 Q256 350 302 370 Q280 400 256 402 Q232 400 210 370 Z" fill="#FF6B6B" stroke="none"/>',
    eyes='<circle cx="190" cy="220" r="26" fill="#FFFFFF"/><circle cx="322" cy="220" r="26" fill="#FFFFFF"/>' + eye(190, 222, 16) + eye(322, 222, 16),
    brows='<path d="M150 160 Q190 130 230 160 M282 160 Q322 130 362 160" fill="none" stroke-width="8"/>',
    extra='<path d="M60 90 L70 112 L94 114 L76 130 L82 154 L60 142 L38 154 L44 130 L26 114 L50 112 Z M452 90 L462 112 L486 114 L468 130 L474 154 L452 142 L430 154 L436 130 L418 114 L442 112 Z" fill="#FF9F1C" stroke-width="4"/>'))


if __name__ == "__main__":
    # Only this file's drawings: batch7's are imported for its helpers, so drop them here.
    from batch7 import ART as ALL
    mine = {k: v for k, v in ALL.items() if k[0] in ("people", "feelings") or k[1] == "bath"}
    write(mine)
