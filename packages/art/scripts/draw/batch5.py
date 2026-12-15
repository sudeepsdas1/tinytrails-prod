from lib import eye, smile, shine, shadow, run_batch
from batch4 import person

ART = {}


def face(mouth, brows="", extra="", fill="#FFC93C", eyes=None):
    return f"""
<circle cx="256" cy="256" r="196" fill="{fill}"/>
{shadow("M370 110 Q470 250 380 400 Q320 450 256 452 Q380 400 410 260 Q420 180 370 110 Z", "#E6A800" if fill == "#FFC93C" else "#CC3F93")}
{eyes or eye(190, 220, 18) + eye(322, 220, 18)}
{brows}
{mouth}
{extra}
"""


ART["happy"] = face('<path d="M150 300 Q256 440 362 300 Z" fill="#FFF8E7"/>', extra='<circle cx="130" cy="290" r="20" fill="#FF6B6B" stroke="none"/><circle cx="382" cy="290" r="20" fill="#FF6B6B" stroke="none"/>')
ART["sad"] = face('<path d="M190 380 Q256 320 322 380" fill="none" stroke-width="8"/>', brows='<path d="M150 170 L220 190 M362 170 L292 190" fill="none" stroke-width="8"/>', extra='<path d="M170 262 C150 300 150 320 170 320 C190 320 190 300 170 262 Z" fill="#5BC0EB"/>', fill="#FFC93C")
ART["angry"] = face('<path d="M180 380 Q256 330 332 380" fill="none" stroke-width="8"/>', brows='<path d="M140 160 L228 204 M372 160 L284 204" fill="none" stroke-width="12"/>', fill="#FF6B6B")
ART["scared"] = face('<ellipse cx="256" cy="372" rx="36" ry="46" fill="#2B2D42"/>', brows='<path d="M150 150 Q190 120 230 150 M362 150 Q322 120 282 150" fill="none" stroke-width="8"/>', eyes='<circle cx="190" cy="226" r="34" fill="#FFF8E7"/><circle cx="322" cy="226" r="34" fill="#FFF8E7"/>' + eye(190, 232, 12) + eye(322, 232, 12), fill="#9B5DE5")

ART["bear"] = f"""
<circle cx="120" cy="120" r="56" fill="#A9714B"/><circle cx="392" cy="120" r="56" fill="#A9714B"/>
<circle cx="120" cy="120" r="28" fill="#F6D3B3" stroke-width="4"/><circle cx="392" cy="120" r="28" fill="#F6D3B3" stroke-width="4"/>
<ellipse cx="256" cy="270" rx="190" ry="180" fill="#A9714B"/>
{shadow("M390 140 Q460 270 390 390 Q330 440 256 448 Q380 410 410 280 Q420 200 390 140 Z", "#7F5233")}
<ellipse cx="256" cy="320" rx="86" ry="68" fill="#F6D3B3"/>
<ellipse cx="256" cy="296" rx="30" ry="22" fill="#2B2D42"/>
<path d="M256 318 L256 342 M256 342 Q232 364 210 346 M256 342 Q280 364 302 346" fill="none" stroke-width="5"/>
{eye(190, 232, 14)}{eye(322, 232, 14)}
"""
ART["pig"] = f"""
<path d="M120 130 L160 60 L220 130 Z M392 130 L352 60 L292 130 Z" fill="#F15BB5"/>
<ellipse cx="256" cy="260" rx="190" ry="170" fill="#F15BB5"/>
{shadow("M390 150 Q460 260 390 380 Q330 430 256 430 Q380 390 410 270 Q420 200 390 150 Z", "#CC3F93")}
<ellipse cx="256" cy="310" rx="76" ry="58" fill="#F6D3B3" stroke="#2B2D42"/>
<ellipse cx="230" cy="310" rx="10" ry="18" fill="#2B2D42" stroke="none"/><ellipse cx="282" cy="310" rx="10" ry="18" fill="#2B2D42" stroke="none"/>
{eye(180, 230, 14)}{eye(332, 230, 14)}
"""
ART["hen"] = f"""
<path d="M40 260 L90 250 L60 330 Z" fill="#FF6B6B"/>
<ellipse cx="240" cy="300" rx="190" ry="150" fill="#FFF8E7"/>
{shadow("M120 400 Q240 470 380 390 Q330 450 240 450 Q160 450 120 400 Z", "#EBDFC0")}
<path d="M120 290 Q200 200 290 300 Q210 380 120 290 Z" fill="#EBDFC0"/>
<path d="M330 150 Q350 90 380 110 Q400 70 420 120 Q440 150 420 180 L340 190 Z" fill="#FF6B6B"/>
<circle cx="390" cy="220" r="74" fill="#FFF8E7"/>
<path d="M450 210 L500 232 L450 252 Z" fill="#FF9F1C"/>
<path d="M410 260 Q430 310 400 310 Q380 290 410 260 Z" fill="#FF6B6B"/>
{eye(392, 204, 12)}
<path d="M210 450 L210 490 M280 450 L280 490" fill="none" stroke="#FF9F1C" stroke-width="10"/>
"""
ART["frog"] = f"""
<ellipse cx="256" cy="320" rx="200" ry="140" fill="#7BD389"/>
{shadow("M380 220 Q470 320 380 420 Q320 456 256 458 Q400 420 410 330 Q410 270 380 220 Z", "#55B368")}
<circle cx="170" cy="170" r="64" fill="#7BD389"/><circle cx="342" cy="170" r="64" fill="#7BD389"/>
<circle cx="170" cy="170" r="38" fill="#FFF8E7"/><circle cx="342" cy="170" r="38" fill="#FFF8E7"/>
{eye(172, 176, 18)}{eye(344, 176, 18)}
<path d="M130 330 Q256 440 382 330" fill="none" stroke-width="8"/>
<circle cx="140" cy="340" r="16" fill="#FF6B6B" stroke="none"/><circle cx="372" cy="340" r="16" fill="#FF6B6B" stroke="none"/>
"""
ART["polar_bear"] = ART["bear"].replace("#A9714B", "#FFF8E7").replace("#7F5233", "#EBDFC0").replace("#F6D3B3", "#9AA0A6")

ART["grandpa"] = person("#E0A982", "#9AA0A6", "#7F5233", hairstyle="short", glasses=True)
ART["nurse"] = person("#F6D3B3", "#7F5233", "#5BC0EB", hairstyle="short", top='<path d="M196 150 L316 150 L306 106 L206 106 Z" fill="#FFF8E7"/><path d="M256 114 L256 142 M242 128 L270 128" fill="none" stroke="#FF6B6B" stroke-width="8"/>')
ART["farmer"] = person("#B9764E", "#2B2D42", "#5BC0EB", hairstyle="none", top='<ellipse cx="256" cy="146" rx="170" ry="34" fill="#FFC93C"/><path d="M180 146 Q190 70 256 66 Q322 70 332 146 Z" fill="#FFC93C"/>')
ART["baker"] = person("#8A5232", "#2B2D42", "#FFF8E7", hairstyle="none", top='<path d="M170 160 Q150 80 220 90 Q256 50 292 90 Q362 80 342 160 Z" fill="#FFF8E7"/>')
ART["postal_worker"] = person("#F6D3B3", "#5C3A21", "#5BC0EB", hairstyle="short", top='<path d="M160 160 Q170 96 256 92 Q342 96 352 160 Z" fill="#5BC0EB"/><rect x="146" y="150" width="220" height="20" rx="10" fill="#5BC0EB"/>', collar='<rect x="300" y="420" width="90" height="70" rx="10" fill="#FFC93C" stroke-width="5"/>')

ART["stethoscope"] = f"""
<path d="M140 80 Q140 270 256 300 Q372 270 372 80" fill="none" stroke="#9AA0A6" stroke-width="22"/>
<circle cx="140" cy="76" r="22" fill="#9AA0A6"/><circle cx="372" cy="76" r="22" fill="#9AA0A6"/>
<path d="M256 300 L256 380" fill="none" stroke="#9AA0A6" stroke-width="22"/>
<circle cx="256" cy="420" r="62" fill="#5BC0EB"/><circle cx="256" cy="420" r="34" fill="#FFF8E7"/>
"""
ART["watering_can"] = f"""
<path d="M110 200 L110 400 Q110 440 150 440 L330 440 Q370 440 370 400 L370 200 Z" fill="#5BC0EB"/>
{shadow("M310 200 L370 200 L370 400 Q370 440 330 440 L300 440 Q330 400 310 200 Z", "#3A9BC9")}
<path d="M370 280 L470 150 L500 170 L400 340 Z" fill="#5BC0EB"/>
<path d="M470 130 L520 150 L500 190 L450 170 Z" fill="#9AA0A6"/>
<path d="M110 240 Q20 240 40 340 Q60 390 110 370" fill="none" stroke="#3A9BC9" stroke-width="26"/>
<path d="M110 200 Q240 120 370 200" fill="none" stroke="#3A9BC9" stroke-width="22"/>
"""
ART["school_bag"] = f"""
<path d="M180 120 Q180 40 256 40 Q332 40 332 120" fill="none" stroke-width="22"/>
<rect x="100" y="110" width="312" height="360" rx="60" fill="#FF6B6B"/>
{shadow("M340 114 L412 130 L412 410 Q412 470 350 470 L320 470 Q360 380 340 114 Z", "#D94F4F")}
<rect x="140" y="290" width="232" height="140" rx="30" fill="#FFC93C"/>
<path d="M140 340 L372 340" fill="none" stroke-width="5"/>
<circle cx="256" cy="316" r="10" fill="#2B2D42"/>
"""
ART["whistle"] = f"""
<path d="M80 180 L300 180 Q440 180 440 300 Q440 420 330 420 Q220 420 220 330 L220 250 L80 250 Z" fill="#9AA0A6"/>
{shadow("M300 180 Q440 180 440 300 Q440 420 330 420 Q400 360 380 250 Z", "#7B8087")}
<circle cx="330" cy="320" r="46" fill="#FFF8E7"/>
<path d="M120 100 L160 160 M70 120 L120 160" fill="none" stroke-width="8"/>
"""
ART["shaker"] = f"""
<ellipse cx="256" cy="200" rx="130" ry="150" fill="#FF6B6B"/>
{shadow("M340 90 Q400 200 340 330 Q310 350 280 350 Q340 270 340 90 Z", "#D94F4F")}
<rect x="226" y="330" width="60" height="150" rx="24" fill="#A9714B"/>
<circle cx="200" cy="150" r="14" fill="#FFC93C"/><circle cx="270" cy="210" r="14" fill="#5BC0EB"/><circle cx="200" cy="270" r="14" fill="#FFF8E7"/><circle cx="310" cy="130" r="12" fill="#7BD389"/>
"""
ART["scarf"] = f"""
<path d="M80 140 Q256 60 432 140 L432 240 Q256 160 80 240 Z" fill="#FF6B6B"/>
<path d="M300 200 L410 200 L410 470 L300 470 Z" fill="#FF6B6B"/>
<path d="M300 280 L410 280 M300 350 L410 350 M120 160 L120 220 M200 130 L200 190 M290 130 L290 190 M370 150 L370 210" fill="none" stroke="#FFC93C" stroke-width="14"/>
<path d="M300 470 L410 470 M310 470 L310 500 M340 470 L340 500 M370 470 L370 500 M400 470 L400 500" fill="none" stroke="#FF6B6B" stroke-width="8"/>
"""
ART["boots"] = f"""
<path d="M80 100 L220 100 L220 300 C280 320 340 330 380 380 L380 440 L80 440 Z" fill="#FFC93C"/>
{shadow("M80 400 L380 400 L380 440 L80 440 Z", "#E6A800")}
<rect x="70" y="80" width="160" height="40" rx="14" fill="#2B2D42"/>
<path d="M80 440 L380 440" fill="none" stroke-width="22"/>
{shine("M110 160 L110 330", 12)}
"""
ART["bed"] = f"""
<rect x="50" y="150" width="30" height="330" rx="10" fill="#A9714B"/><rect x="432" y="250" width="30" height="230" rx="10" fill="#A9714B"/>
<rect x="50" y="340" width="412" height="80" rx="24" fill="#5BC0EB"/>
<rect x="80" y="280" width="140" height="70" rx="28" fill="#FFF8E7"/>
<path d="M220 340 L432 340 L432 300 Q330 260 220 300 Z" fill="#FF6B6B"/>
<rect x="50" y="420" width="412" height="30" rx="10" fill="#A9714B"/>
"""
ART["piano"] = f"""
<rect x="40" y="130" width="432" height="260" rx="30" fill="#2B2D42"/>
<rect x="64" y="160" width="384" height="200" rx="12" fill="#FFF8E7"/>
<path d="M128 160 L128 360 M192 160 L192 360 M256 160 L256 360 M320 160 L320 360 M384 160 L384 360" fill="none" stroke-width="5"/>
<path d="M104 160 L152 160 L152 270 L104 270 Z M168 160 L216 160 L216 270 L168 270 Z M296 160 L344 160 L344 270 L296 270 Z M360 160 L408 160 L408 270 L360 270 Z" fill="#2B2D42"/>
"""
ART["helicopter"] = f"""
<path d="M60 90 L452 90 M256 90 L256 140" fill="none" stroke-width="12"/>
<ellipse cx="240" cy="250" rx="150" ry="104" fill="#FF6B6B"/>
<path d="M360 220 L470 190 L470 240 L370 280 Z" fill="#FF6B6B"/>
<path d="M440 150 L500 150 L490 250" fill="none" stroke-width="10"/>
<path d="M240 160 Q330 170 350 250 L240 250 Z" fill="#5BC0EB"/>
<path d="M90 350 L390 350 M160 350 L170 310 M300 350 L290 310" fill="none" stroke-width="12"/>
"""
ART["scooter"] = f"""
<circle cx="110" cy="400" r="54" fill="#2B2D42"/><circle cx="110" cy="400" r="22" fill="#9AA0A6"/>
<circle cx="400" cy="400" r="54" fill="#2B2D42"/><circle cx="400" cy="400" r="22" fill="#9AA0A6"/>
<rect x="90" y="340" width="260" height="30" rx="14" fill="#5BC0EB"/>
<path d="M360 360 L340 90 L420 70" fill="none" stroke="#FF6B6B" stroke-width="22"/>
<path d="M400 400 L360 360" fill="none" stroke-width="16"/>
"""
ART["truck"] = f"""
<rect x="40" y="130" width="280" height="230" rx="22" fill="#5BC0EB"/>
<path d="M320 200 L420 200 L470 280 L470 360 L320 360 Z" fill="#FFC93C"/>
<path d="M350 224 L410 224 L440 280 L350 280 Z" fill="#FFF8E7"/>
<circle cx="130" cy="380" r="48" fill="#2B2D42"/><circle cx="130" cy="380" r="18" fill="#9AA0A6"/>
<circle cx="400" cy="380" r="48" fill="#2B2D42"/><circle cx="400" cy="380" r="18" fill="#9AA0A6"/>
"""
ART["sunflower"] = f"""
<path d="M256 300 L256 480" fill="none" stroke="#55B368" stroke-width="18"/>
<path d="M256 420 C200 380 140 400 130 440 C190 460 240 450 256 420 Z" fill="#7BD389"/>
<g fill="#FFC93C"><ellipse cx="256" cy="80" rx="34" ry="64"/><ellipse cx="256" cy="320" rx="34" ry="64" /><ellipse cx="96" cy="200" rx="64" ry="34"/><ellipse cx="416" cy="200" rx="64" ry="34"/><ellipse cx="150" cy="100" rx="34" ry="64" transform="rotate(-45 150 100)"/><ellipse cx="362" cy="100" rx="34" ry="64" transform="rotate(45 362 100)"/><ellipse cx="150" cy="300" rx="34" ry="64" transform="rotate(45 150 300)"/><ellipse cx="362" cy="300" rx="34" ry="64" transform="rotate(-45 362 300)"/></g>
<circle cx="256" cy="200" r="90" fill="#7F5233"/>
{eye(228, 190, 10)}{eye(284, 190, 10)}
{smile(256, 226, 36)}
"""
ART["water"] = f"""
<path d="M256 40 C170 160 90 240 90 330 C90 420 160 480 256 480 C352 480 422 420 422 330 C422 240 342 160 256 40 Z" fill="#5BC0EB"/>
{shadow("M300 120 C380 210 422 270 422 330 C422 420 352 480 256 480 C340 450 380 380 360 300 C350 240 330 180 300 120 Z", "#3A9BC9")}
{shine("M150 330 Q150 270 190 230", 16)}
"""
ART["wind"] = f"""
<path d="M60 180 L330 180 C410 180 410 90 340 90 C300 90 290 130 310 140" fill="none" stroke="#5BC0EB" stroke-width="22"/>
<path d="M60 270 L400 270 C480 270 480 360 410 360 C370 360 360 320 380 310" fill="none" stroke="#5BC0EB" stroke-width="22"/>
<path d="M120 360 L250 360 C310 360 310 430 260 430" fill="none" stroke="#5BC0EB" stroke-width="22"/>
"""
ART["grass"] = f"""
<path d="M60 460 Q80 300 70 180 Q120 280 130 460 Z M130 460 Q140 240 160 100 Q200 240 200 460 Z M200 460 Q230 260 256 140 Q290 270 270 460 Z M270 460 Q300 270 340 160 Q370 270 340 460 Z M340 460 Q370 300 420 220 Q430 330 410 460 Z" fill="#7BD389"/>
"""
ART["tulip"] = f"""
<path d="M256 280 L256 480" fill="none" stroke="#55B368" stroke-width="16"/>
<path d="M256 440 C200 400 140 420 130 460 C190 480 240 470 256 440 Z" fill="#7BD389"/>
<path d="M150 120 Q150 280 256 300 Q362 280 362 120 L310 190 L256 90 L202 190 Z" fill="#F15BB5"/>
{shadow("M310 190 L362 120 Q362 280 256 300 Q330 260 310 190 Z", "#CC3F93")}
"""
ART["hedgehog"] = f"""
<path d="M50 340 Q40 130 220 110 Q440 100 470 300 Q480 400 380 420 L120 420 Q60 410 50 340 Z" fill="#7F5233"/>
<path d="M90 160 L110 110 L140 150 L170 90 L200 140 L240 80 L270 135 L310 90 L330 150 L380 110 L390 170 L440 160 L430 230 Z" fill="#7F5233"/>
<path d="M330 420 C300 300 330 220 420 230 C470 260 490 330 480 380 Q470 420 420 420 Z" fill="#F6D3B3"/>
<circle cx="482" cy="340" r="14" fill="#2B2D42" stroke="none"/>
{eye(420, 300, 12)}
<path d="M150 420 L150 460 M250 420 L250 460" fill="none" stroke="#7F5233" stroke-width="16"/>
"""

if __name__ == "__main__":
    run_batch(ART)
