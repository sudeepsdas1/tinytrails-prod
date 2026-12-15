from lib import eye, smile, shine, shadow, run_batch

ART = {}

ART["banana"] = f"""
<path d="M120 120 C110 260 200 410 380 420 C440 424 470 380 440 350 C330 350 260 250 250 120 Z" fill="#FFC93C"/>
{shadow("M300 330 C340 380 400 400 440 350 C470 380 440 424 380 420 C330 418 300 380 300 330 Z", "#E6A800")}
<path d="M120 120 L250 120 L244 80 L126 80 Z" fill="#A9714B"/>
{shine("M156 170 Q160 280 220 350", 12)}
"""

ART["carrot"] = f"""
<path d="M300 110 C230 90 180 120 160 140 C130 170 130 190 150 200 L60 440 C60 470 90 470 100 450 L350 290 C380 270 370 220 340 190 Z" fill="#FF9F1C" transform="rotate(0)"/>
{shadow("M240 220 L100 450 C90 470 60 470 60 440 L120 280 Z", "#D98400")}
<path d="M120 300 L170 290 M160 360 L210 340 M210 260 L260 250" fill="none" stroke="#D98400" stroke-width="6"/>
<path d="M330 120 C340 60 380 30 410 40 C410 80 380 110 330 120 Z M350 150 C400 110 450 120 470 150 C440 180 390 180 350 150 Z M310 100 C290 50 300 20 330 10 C350 40 340 80 310 100 Z" fill="#7BD389"/>
"""

ART["orange"] = f"""
<circle cx="256" cy="280" r="180" fill="#FF9F1C"/>
{shadow("M360 150 Q460 280 360 410 Q300 450 240 458 Q400 420 420 280 Q420 210 360 150 Z", "#D98400")}
<path d="M256 110 Q250 70 280 50" fill="none" stroke="#A9714B" stroke-width="12"/>
<path d="M262 100 C300 40 360 50 380 80 C340 110 290 120 262 100 Z" fill="#7BD389"/>
{shine("M140 260 Q150 200 200 170", 14)}
<circle cx="200" cy="300" r="5" fill="#D98400" stroke="none"/><circle cx="290" cy="340" r="5" fill="#D98400" stroke="none"/><circle cx="250" cy="250" r="5" fill="#D98400" stroke="none"/>
"""

ART["egg"] = f"""
<path d="M256 50 C150 50 90 200 90 300 C90 400 160 460 256 460 C352 460 422 400 422 300 C422 200 362 50 256 50 Z" fill="#FFF8E7"/>
{shadow("M330 90 C400 180 410 300 380 380 C350 440 300 458 256 460 C352 460 422 400 422 300 C422 200 380 110 330 90 Z", "#EBDFC0")}
{shine("M160 280 Q150 190 200 130", 14)}
"""

ART["cake"] = f"""
<rect x="70" y="260" width="372" height="170" rx="30" fill="#F6D3B3"/>
<path d="M70 290 Q110 340 150 290 Q190 340 230 290 Q270 340 310 290 Q350 340 390 290 Q420 330 442 290 L442 260 Q442 220 400 220 L112 220 Q70 220 70 260 Z" fill="#F15BB5"/>
{shadow("M70 400 L442 400 L442 430 L70 430 Z", "#E0A982")}
<path d="M170 220 L170 150 M256 220 L256 140 M342 220 L342 150" fill="none" stroke="#5BC0EB" stroke-width="22"/>
<path d="M170 140 Q150 100 170 80 Q190 100 170 140 Z M256 130 Q236 90 256 70 Q276 90 256 130 Z M342 140 Q322 100 342 80 Q362 100 342 140 Z" fill="#FFC93C"/>
<circle cx="140" cy="370" r="14" fill="#FF6B6B"/><circle cx="256" cy="370" r="14" fill="#FF6B6B"/><circle cx="372" cy="370" r="14" fill="#FF6B6B"/>
"""

ART["duck"] = f"""
<path d="M70 300 C70 220 150 200 200 230 L250 200 C250 130 300 90 350 110 C400 130 400 200 360 230 C420 240 450 300 430 360 C410 420 330 440 250 440 C150 440 70 400 70 300 Z" fill="#FFC93C"/>
{shadow("M120 380 Q250 440 400 380 Q380 430 330 440 L250 440 Q160 440 120 380 Z", "#E6A800")}
<path d="M350 150 L430 160 Q440 180 410 190 L350 190 Z" fill="#FF9F1C"/>
{eye(330, 150, 11)}
<path d="M180 290 Q250 250 310 320 Q260 350 180 290 Z" fill="#E6A800"/>
"""

ART["penguin"] = f"""
<ellipse cx="256" cy="270" rx="150" ry="190" fill="#2B2D42"/>
<ellipse cx="256" cy="310" rx="100" ry="140" fill="#FFF8E7"/>
<path d="M110 260 Q50 330 80 390 Q130 360 150 300 Z M402 260 Q462 330 432 390 Q382 360 362 300 Z" fill="#2B2D42"/>
<path d="M226 190 L286 190 L256 230 Z" fill="#FF9F1C"/>
{eye(216, 160, 11)}{eye(296, 160, 11)}
<path d="M190 458 Q170 440 200 430 L240 440 L226 460 Z M322 458 Q342 440 312 430 L272 440 L286 460 Z" fill="#FF9F1C"/>
"""

ART["whale"] = f"""
<path d="M40 260 C40 150 140 100 260 110 C370 120 440 190 450 260 C480 230 490 170 470 140 C520 160 520 250 470 300 C440 380 330 420 230 410 C110 400 40 350 40 260 Z" fill="#5BC0EB"/>
{shadow("M60 320 Q200 420 400 360 Q330 430 230 410 C130 400 70 360 60 320 Z", "#3A9BC9")}
<path d="M80 290 Q250 360 430 290 Q400 360 250 380 Q110 370 80 290 Z" fill="#FFF8E7" stroke-width="4"/>
{eye(150, 230, 12)}
{smile(120, 280, 40)}
<path d="M240 110 Q240 60 210 40 M240 110 Q250 60 290 50" fill="none" stroke="#5BC0EB" stroke-width="10"/>
"""

ART["crab"] = f"""
<path d="M120 280 L60 340 M140 320 L90 390 M392 280 L452 340 M372 320 L422 390" fill="none" stroke="#D94F4F" stroke-width="16"/>
<path d="M130 230 C60 200 40 120 80 90 C130 80 150 130 160 170 Z M382 230 C452 200 472 120 432 90 C382 80 362 130 352 170 Z" fill="#FF6B6B"/>
<ellipse cx="256" cy="290" rx="150" ry="110" fill="#FF6B6B"/>
{shadow("M330 190 Q420 280 340 380 Q420 360 406 280 Q390 210 330 190 Z", "#D94F4F")}
<path d="M216 190 L216 150 M296 190 L296 150" fill="none" stroke-width="10"/>
<circle cx="216" cy="140" r="24" fill="#FFF8E7"/><circle cx="296" cy="140" r="24" fill="#FFF8E7"/>
{eye(216, 144, 11)}{eye(296, 144, 11)}
{smile(256, 300, 70)}
"""

ART["shell"] = f"""
<path d="M256 60 C120 60 50 200 70 320 C90 400 170 450 256 450 C342 450 422 400 442 320 C462 200 392 60 256 60 Z" fill="#F6D3B3"/>
{shadow("M330 90 C420 160 450 260 430 340 C410 420 330 450 256 450 C352 450 422 400 442 320 C462 200 410 110 330 90 Z", "#E0A982")}
<path d="M256 450 L256 90 M256 450 L150 120 M256 450 L100 200 M256 450 L362 120 M256 450 L412 200" fill="none" stroke="#F15BB5" stroke-width="8"/>
<path d="M200 450 L312 450 L300 480 L212 480 Z" fill="#F6D3B3"/>
"""

ART["seed"] = f"""
<path d="M256 70 C140 80 90 260 150 380 C200 460 320 440 370 340 C430 220 380 80 256 70 Z" fill="#A9714B"/>
{shadow("M300 80 C390 120 410 240 360 350 C330 410 290 440 250 440 C340 420 380 300 360 200 Q350 120 300 80 Z", "#7F5233")}
<path d="M256 90 Q220 250 250 420" fill="none" stroke="#F6D3B3" stroke-width="8"/>
{shine("M170 170 Q165 250 200 320", 12)}
"""

ART["nest"] = f"""
<ellipse cx="256" cy="260" rx="62" ry="80" fill="#FFF8E7" transform="rotate(-20 256 260)"/>
<ellipse cx="190" cy="270" rx="50" ry="66" fill="#5BC0EB" transform="rotate(10 190 270)"/>
<ellipse cx="320" cy="270" rx="50" ry="66" fill="#FFF8E7" transform="rotate(25 320 270)"/>
<path d="M50 300 C60 400 150 460 256 460 C362 460 452 400 462 300 C400 340 112 340 50 300 Z" fill="#A9714B"/>
<path d="M80 360 Q256 410 432 360 M110 410 Q256 450 402 410 M60 320 Q256 370 452 320" fill="none" stroke="#7F5233" stroke-width="8"/>
"""

ART["stars"] = f"""
<path d="M256 60 L300 180 L430 186 L328 266 L364 392 L256 320 L148 392 L184 266 L82 186 L212 180 Z" fill="#FFC93C"/>
{shadow("M300 180 L430 186 L328 266 L364 392 L290 340 Q320 260 300 180 Z", "#E6A800")}
<path d="M90 370 L106 410 L148 414 L116 442 L126 482 L90 460 L54 482 L64 442 L32 414 L74 410 Z" fill="#FFC93C" stroke-width="5"/>
<path d="M430 60 L444 94 L480 98 L452 122 L460 158 L430 140 L400 158 L408 122 L380 98 L416 94 Z" fill="#FFC93C" stroke-width="5"/>
{eye(230, 230, 10)}{eye(284, 230, 10)}
{smile(256, 262, 34)}
"""

ART["rain"] = f"""
<path d="M130 260 C50 260 40 160 120 150 C110 60 220 20 270 80 C310 20 420 50 410 140 C480 150 480 260 400 260 Z" fill="#9AA0A6"/>
{shadow("M130 260 L400 260 C440 260 460 230 456 200 C420 230 300 230 130 260 Z", "#7B8087")}
<path d="M140 310 L120 370 M220 310 L200 370 M300 310 L280 370 M380 310 L360 370 M180 390 L160 450 M260 390 L240 450 M340 390 L320 450" fill="none" stroke="#5BC0EB" stroke-width="16"/>
"""

ART["mirror"] = f"""
<ellipse cx="256" cy="200" rx="150" ry="170" fill="#FFC93C"/>
<ellipse cx="256" cy="200" rx="118" ry="138" fill="#5BC0EB"/>
{shine("M170 150 Q180 110 220 90", 16)}
{shine("M160 200 Q162 180 170 170", 10)}
<path d="M226 370 L286 370 L296 480 L216 480 Z" fill="#A9714B"/>
{shadow("M266 370 L286 370 L296 480 L276 480 Z", "#7F5233")}
"""

ART["spoon"] = f"""
<path d="M256 250 L256 460" fill="none" stroke="#2B2D42" stroke-width="44"/>
<path d="M256 250 L256 460" fill="none" stroke="#9AA0A6" stroke-width="32"/>
<ellipse cx="256" cy="130" rx="90" ry="110" fill="#9AA0A6"/>
{shadow("M300 40 Q380 130 300 230 Q350 130 300 40 Z", "#7B8087")}
{shine("M200 90 Q198 130 214 170", 12)}
"""

ART["plate"] = f"""
<circle cx="256" cy="256" r="200" fill="#FFF8E7"/>
{shadow("M390 110 Q480 260 380 400 Q300 460 200 450 Q400 420 430 260 Q430 170 390 110 Z", "#EBDFC0")}
<circle cx="256" cy="256" r="130" fill="#FFF8E7" stroke="#5BC0EB" stroke-width="10"/>
<circle cx="256" cy="256" r="150" fill="none" stroke="#5BC0EB" stroke-width="5"/>
"""

ART["bell"] = f"""
<path d="M256 70 C150 70 130 190 130 280 C130 330 90 360 70 380 L442 380 C422 360 382 330 382 280 C382 190 362 70 256 70 Z" fill="#FFC93C"/>
{shadow("M330 90 C380 140 382 220 382 280 C382 330 422 360 442 380 L400 380 C380 330 350 300 350 240 C350 170 340 120 330 90 Z", "#E6A800")}
<circle cx="256" cy="60" r="26" fill="#FFC93C"/>
<path d="M214 380 Q256 470 298 380 Z" fill="#A9714B"/>
{shine("M180 160 Q172 220 176 270", 14)}
"""

ART["kite"] = f"""
<path d="M256 40 L420 220 L256 380 L92 220 Z" fill="#FF6B6B"/>
<path d="M256 40 L420 220 L256 220 Z" fill="#FFC93C"/>
<path d="M92 220 L256 380 L256 220 Z" fill="#5BC0EB"/>
<path d="M256 40 L256 380 M92 220 L420 220" fill="none" stroke-width="5"/>
<path d="M256 380 Q230 420 270 440 Q310 460 280 490" fill="none" stroke-width="5"/>
<path d="M250 410 L222 396 L222 428 Z M284 460 L312 446 L312 478 Z" fill="#F15BB5" stroke-width="5"/>
"""

ART["cup"] = f"""
<path d="M110 130 L130 400 Q135 440 190 440 L322 440 Q377 440 382 400 L402 130 Z" fill="#5BC0EB"/>
{shadow("M330 135 L402 130 L382 400 Q377 440 322 440 L300 440 Q350 420 340 380 Z", "#3A9BC9")}
<path d="M398 190 Q480 190 470 270 Q460 340 380 340" fill="none" stroke-width="30"/>
<path d="M398 190 Q480 190 470 270 Q460 340 380 340" fill="none" stroke="#5BC0EB" stroke-width="18"/>
<ellipse cx="256" cy="130" rx="146" ry="30" fill="#FFF8E7"/>
{shine("M150 190 L160 360", 14)}
"""

ART["gift"] = f"""
<rect x="70" y="210" width="372" height="240" rx="20" fill="#5BC0EB"/>
{shadow("M360 215 L442 210 L442 430 Q442 450 420 450 L340 450 Q380 380 360 215 Z", "#3A9BC9")}
<rect x="50" y="150" width="412" height="80" rx="18" fill="#9B5DE5"/>
<rect x="222" y="150" width="68" height="300" fill="#FFC93C"/>
<path d="M256 150 C190 150 150 100 180 70 C210 40 250 100 256 150 Z M256 150 C322 150 362 100 332 70 C302 40 262 100 256 150 Z" fill="#FFC93C"/>
"""

ART["shoes"] = f"""
<path d="M40 380 L40 260 C40 230 80 220 110 240 C150 270 190 300 250 300 L440 300 C480 300 480 380 440 380 Z" fill="#FF6B6B"/>
{shadow("M40 350 L460 350 Q470 380 440 380 L40 380 Z", "#D94F4F")}
<rect x="30" y="376" width="446" height="38" rx="18" fill="#FFF8E7"/>
<path d="M150 266 L190 300 M200 282 L230 312" fill="none" stroke="#FFF8E7" stroke-width="10"/>
<path d="M120 250 Q130 210 90 190" fill="none" stroke="#FF6B6B" stroke-width="0"/>
"""

ART["candles"] = f"""
<rect x="110" y="220" width="56" height="240" rx="10" fill="#FF6B6B"/>
<rect x="228" y="180" width="56" height="280" rx="10" fill="#5BC0EB"/>
<rect x="346" y="240" width="56" height="220" rx="10" fill="#7BD389"/>
<path d="M110 300 L166 280 M110 360 L166 340 M228 260 L284 240 M228 340 L284 320 M346 320 L402 300 M346 390 L402 370" fill="none" stroke="#FFF8E7" stroke-width="10"/>
<path d="M138 220 L138 196 M256 180 L256 156 M374 240 L374 216" fill="none" stroke-width="6"/>
<path d="M138 190 C110 160 126 120 138 100 C150 120 166 160 138 190 Z M256 150 C228 120 244 80 256 60 C268 80 284 120 256 150 Z M374 210 C346 180 362 140 374 120 C386 140 402 180 374 210 Z" fill="#FFC93C"/>
"""

ART["lantern"] = f"""
<path d="M256 40 L256 80" fill="none" stroke-width="10"/>
<path d="M170 120 L342 120 L330 90 L182 90 Z" fill="#7F5233"/>
<path d="M170 120 C100 200 100 340 170 420 L342 420 C412 340 412 200 342 120 Z" fill="#FF6B6B"/>
{shadow("M342 120 C412 200 412 340 342 420 L300 420 C360 330 360 210 310 120 Z", "#D94F4F")}
<path d="M256 120 L256 420 M200 120 Q170 270 200 420 M312 120 Q342 270 312 420" fill="none" stroke="#FFC93C" stroke-width="8"/>
<path d="M170 420 L342 420 L330 460 L182 460 Z" fill="#7F5233"/>
<path d="M256 450 L256 490" fill="none" stroke-width="10"/>
"""

if __name__ == "__main__":
    run_batch(ART)
