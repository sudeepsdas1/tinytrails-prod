from lib import eye, smile, shine, shadow, run_batch

ART = {}

ART["tongue"] = f"""
<path d="M60 190 Q256 80 452 190 Q450 330 256 400 Q62 330 60 190 Z" fill="#9B5DE5" opacity="1"/>
<path d="M60 190 Q256 80 452 190 Q450 330 256 400 Q62 330 60 190 Z" fill="#CC3F93"/>
<path d="M170 250 Q256 420 342 250 L342 330 Q342 440 256 440 Q170 440 170 330 Z" fill="#FF6B6B"/>
<path d="M256 270 L256 380" fill="none" stroke="#D94F4F" stroke-width="6"/>
"""
ART["skin"] = f"""
<path d="M150 90 Q256 50 362 90 L420 200 L370 230 L370 450 L142 450 L142 230 L92 200 Z" fill="#E0A982"/>
{shadow("M300 90 L362 90 L420 200 L370 230 L370 450 L330 450 L330 200 Z", "#BE8A62")}
<path d="M210 120 Q256 160 302 120" fill="none" stroke-width="5"/>
"""
ART["lungs"] = f"""
<path d="M256 80 L256 200" fill="none" stroke="#9AA0A6" stroke-width="22"/>
<path d="M256 200 Q220 230 180 250 M256 200 Q292 230 332 250" fill="none" stroke="#9AA0A6" stroke-width="16"/>
<path d="M230 150 C120 150 70 300 90 390 C100 440 200 440 230 380 Z" fill="#F15BB5"/>
<path d="M282 150 C392 150 442 300 422 390 C412 440 312 440 282 380 Z" fill="#F15BB5"/>
{shadow("M282 150 C392 150 442 300 422 390 C412 440 312 440 282 380 C320 300 320 220 282 150 Z", "#CC3F93")}
"""
ART["knee"] = f"""
<path d="M180 40 L332 40 L332 210 Q352 260 332 300 L332 470 L180 470 L180 300 Q160 260 180 210 Z" fill="#E0A982"/>
<circle cx="256" cy="256" r="58" fill="#F6D3B3"/>
<path d="M220 256 Q256 226 292 256" fill="none" stroke-width="5"/>
{shadow("M290 40 L332 40 L332 470 L290 470 Z", "#BE8A62")}
"""
ART["shoulder"] = f"""
<path d="M40 470 L40 280 Q40 160 150 160 L420 160 Q480 160 480 230 L480 470 Z" fill="#E0A982"/>
<circle cx="150" cy="250" r="86" fill="#F6D3B3"/>
<path d="M120 250 Q150 220 180 250" fill="none" stroke-width="5"/>
"""
ART["elbow"] = f"""
<path d="M60 130 L200 130 Q360 130 420 260 L420 470 L280 470 L280 300 Q260 270 200 270 L60 270 Z" fill="#E0A982"/>
<circle cx="350" cy="230" r="50" fill="#F6D3B3"/>
<path d="M326 230 Q350 206 374 230" fill="none" stroke-width="5"/>
"""
ART["wrist"] = f"""
<rect x="120" y="40" width="130" height="200" rx="30" fill="#E0A982"/>
<rect x="90" y="220" width="190" height="40" rx="14" fill="#5BC0EB"/>
<path d="M100 260 L100 440 Q100 470 130 470 L240 470 Q270 470 270 440 L270 260 Z" fill="#F6D3B3"/>
<path d="M150 330 L150 450 M190 330 L190 450 M230 330 L230 450" fill="none" stroke-width="5"/>
"""
ART["ankle"] = f"""
<rect x="170" y="40" width="130" height="250" rx="30" fill="#E0A982"/>
<rect x="150" y="270" width="170" height="40" rx="14" fill="#7BD389"/>
<path d="M170 310 L300 310 L300 390 Q420 400 440 450 L440 480 L120 480 L120 400 Z" fill="#F6D3B3"/>
"""

ART["root"] = f"""
<rect x="40" y="40" width="432" height="120" rx="14" fill="#7BD389"/>
<rect x="40" y="130" width="432" height="340" rx="14" fill="#A9714B"/>
<path d="M256 130 L256 300 M256 200 Q190 240 150 340 M256 240 Q330 270 370 360 M256 300 Q240 380 220 440 M256 300 Q290 380 300 440" fill="none" stroke="#F6D3B3" stroke-width="12"/>
"""
ART["stem"] = f"""
<path d="M256 120 L256 480" fill="none" stroke="#55B368" stroke-width="22"/>
<path d="M256 380 C190 350 140 370 130 410 C190 430 240 420 256 380 Z M256 300 C320 270 370 290 382 330 C322 350 272 340 256 300 Z" fill="#7BD389"/>
<circle cx="256" cy="90" r="50" fill="#F15BB5"/><circle cx="256" cy="90" r="20" fill="#FFC93C"/>
"""
ART["petals"] = f"""
<g fill="#F15BB5"><ellipse cx="256" cy="110" rx="52" ry="86"/><ellipse cx="256" cy="402" rx="52" ry="86"/><ellipse cx="110" cy="256" rx="86" ry="52"/><ellipse cx="402" cy="256" rx="86" ry="52"/></g>
<circle cx="256" cy="256" r="64" fill="#FFC93C"/>
"""
ART["planet_earth"] = f"""
<circle cx="256" cy="256" r="200" fill="#5BC0EB"/>
<path d="M130 150 Q200 90 260 150 Q250 220 190 230 Q140 240 130 150 Z M300 280 Q380 250 420 320 Q400 410 330 400 Q280 360 300 280 Z" fill="#7BD389"/>
{shadow("M370 110 Q450 250 380 390 Q320 450 256 456 Q380 400 410 260 Q420 180 370 110 Z", "#3A9BC9")}
{shine("M120 250 Q130 190 170 150", 12)}
"""
ART["planets"] = f"""
<circle cx="150" cy="170" r="110" fill="#FF9F1C"/><circle cx="360" cy="320" r="90" fill="#9B5DE5"/>
<ellipse cx="360" cy="320" rx="150" ry="30" fill="none" stroke-width="12" transform="rotate(-20 360 320)"/>
<circle cx="400" cy="110" r="44" fill="#5BC0EB"/><circle cx="130" cy="400" r="50" fill="#7BD389"/>
{shine("M80 140 Q96 100 140 82", 12)}
"""
ART["snowflakes"] = f"""
<path d="M256 40 L256 472 M70 148 L442 364 M70 364 L442 148" fill="none" stroke="#5BC0EB" stroke-width="22"/>
<path d="M226 80 L256 110 L286 80 M226 432 L256 402 L286 432 M100 160 L146 170 L136 124 M412 352 L366 342 L376 388 M100 352 L146 342 L136 388 M412 160 L366 170 L376 124" fill="none" stroke="#5BC0EB" stroke-width="14"/>
<circle cx="256" cy="256" r="30" fill="#FFF8E7"/>
"""
ART["soil"] = f"""
<path d="M30 140 L482 140 L482 470 L30 470 Z" fill="#A9714B"/>
<path d="M30 140 Q130 100 256 140 Q380 100 482 140 L482 180 L30 180 Z" fill="#7F5233"/>
<circle cx="110" cy="280" r="18" fill="#7F5233"/><circle cx="260" cy="330" r="22" fill="#7F5233"/><circle cx="390" cy="260" r="16" fill="#7F5233"/><circle cx="190" cy="410" r="16" fill="#F6D3B3"/><circle cx="400" cy="400" r="20" fill="#7F5233"/>
"""
ART["sky"] = f"""
<rect x="30" y="60" width="452" height="392" rx="40" fill="#5BC0EB"/>
<circle cx="390" cy="150" r="56" fill="#FFC93C"/>
<path d="M100 330 C40 330 40 250 100 246 C100 190 190 180 210 230 C250 200 310 230 300 290 C350 290 350 330 300 330 Z" fill="#FFF8E7"/>
"""
ART["lotus"] = f"""
<path d="M40 400 Q256 480 472 400 Q256 440 40 400 Z" fill="#5BC0EB"/>
<path d="M256 90 Q180 200 256 360 Q332 200 256 90 Z" fill="#F15BB5"/>
<path d="M256 360 Q90 330 90 190 Q190 220 256 360 Z" fill="#F15BB5"/>
<path d="M256 360 Q422 330 422 190 Q322 220 256 360 Z" fill="#F15BB5"/>
<path d="M120 400 Q256 480 392 400 Q256 350 120 400 Z" fill="#7BD389"/>
"""

ART["vegetables"] = f"""
<circle cx="170" cy="330" r="110" fill="#FF6B6B"/>
<path d="M170 220 Q150 180 120 170 M170 220 Q190 170 230 170" fill="none" stroke="#55B368" stroke-width="16"/>
<path d="M350 120 C420 150 450 250 430 330 C400 420 340 440 330 440 C300 400 300 220 350 120 Z" fill="#FF9F1C"/>
<path d="M350 120 Q340 70 370 40 M350 120 Q380 80 420 90" fill="none" stroke="#55B368" stroke-width="14"/>
<ellipse cx="300" cy="440" rx="100" ry="40" fill="#7BD389"/>
"""
ART["rice"] = f"""
<path d="M60 250 Q256 360 452 250 L420 400 Q256 480 92 400 Z" fill="#5BC0EB"/>
<path d="M80 250 Q110 130 256 110 Q402 130 432 250 Q256 330 80 250 Z" fill="#FFF8E7"/>
<g fill="#EBDFC0" stroke="none"><ellipse cx="200" cy="200" rx="14" ry="8"/><ellipse cx="270" cy="170" rx="14" ry="8"/><ellipse cx="330" cy="215" rx="14" ry="8"/><ellipse cx="240" cy="240" rx="14" ry="8"/></g>
"""
ART["corn"] = f"""
<ellipse cx="256" cy="250" rx="90" ry="190" fill="#FFC93C"/>
<path d="M210 100 L210 400 M256 70 L256 430 M302 100 L302 400 M180 180 L332 180 M180 260 L332 260 M185 340 L327 340" fill="none" stroke="#E6A800" stroke-width="6"/>
<path d="M256 470 C130 440 100 280 150 200 C170 330 220 400 256 470 Z M256 470 C382 440 412 280 362 200 C342 330 292 400 256 470 Z" fill="#7BD389"/>
"""
ART["fruit"] = f"""
<circle cx="150" cy="330" r="100" fill="#FF6B6B"/><circle cx="350" cy="330" r="100" fill="#FF9F1C"/>
<path d="M255 130 C230 130 200 150 190 200 C250 220 290 180 300 130 Z M95 260 Q140 190 170 130" fill="#7BD389"/>
<path d="M150 235 Q150 200 170 180 M350 235 Q350 200 370 180" fill="none" stroke="#A9714B" stroke-width="10"/>
{shine("M100 300 Q105 260 135 245", 12)}
"""
ART["peas"] = f"""
<path d="M60 300 Q256 120 452 300 Q256 440 60 300 Z" fill="#7BD389"/>
<circle cx="150" cy="310" r="42" fill="#55B368"/><circle cx="256" cy="320" r="46" fill="#55B368"/><circle cx="362" cy="310" r="42" fill="#55B368"/>
<path d="M90 280 Q256 170 420 280" fill="none" stroke="#55B368" stroke-width="8"/>
"""
ART["wheat"] = f"""
<path d="M256 480 L256 120" fill="none" stroke="#E6A800" stroke-width="12"/>
<g fill="#FFC93C"><ellipse cx="256" cy="80" rx="22" ry="40"/><ellipse cx="210" cy="140" rx="22" ry="40" transform="rotate(-30 210 140)"/><ellipse cx="302" cy="140" rx="22" ry="40" transform="rotate(30 302 140)"/><ellipse cx="206" cy="230" rx="22" ry="40" transform="rotate(-30 206 230)"/><ellipse cx="306" cy="230" rx="22" ry="40" transform="rotate(30 306 230)"/><ellipse cx="206" cy="320" rx="22" ry="40" transform="rotate(-30 206 320)"/><ellipse cx="306" cy="320" rx="22" ry="40" transform="rotate(30 306 320)"/></g>
"""
ART["aubergine"] = f"""
<path d="M170 150 C60 230 120 450 230 450 C360 450 420 260 340 150 Z" fill="#9B5DE5"/>
{shadow("M300 160 C400 260 350 430 230 450 C330 400 360 250 300 160 Z", "#7A3FC2")}
<path d="M170 150 L340 150 L300 90 L250 130 L210 90 Z" fill="#7BD389"/>
<path d="M256 90 Q256 50 290 30" fill="none" stroke="#55B368" stroke-width="14"/>
{shine("M150 270 Q150 330 190 380", 14)}
"""
ART["breakfast"] = f"""
<circle cx="256" cy="270" r="200" fill="#FFF8E7"/>
<ellipse cx="220" cy="250" rx="100" ry="76" fill="#FFFFFF"/><circle cx="220" cy="250" r="42" fill="#FFC93C"/>
<path d="M310 360 Q420 300 420 200 Q330 240 310 360 Z" fill="#FF6B6B"/>
<path d="M120 380 Q200 440 280 400 Q220 360 120 380 Z" fill="#7BD389"/>
"""

ART["bat"] = f"""
<path d="M256 240 Q160 110 30 150 Q90 200 70 280 Q150 230 200 300 Q256 270 256 270 Q256 270 312 300 Q362 230 442 280 Q422 200 482 150 Q352 110 256 240 Z" fill="#7F5233"/>
<ellipse cx="256" cy="290" rx="62" ry="86" fill="#A9714B"/>
<path d="M214 210 L206 160 L240 190 M298 210 L306 160 L272 190" fill="#A9714B"/>
{eye(234, 270, 9)}{eye(278, 270, 9)}
{smile(256, 304, 26)}
"""
ART["goat"] = f"""
<path d="M170 110 Q130 30 180 10 M342 110 Q382 30 332 10" fill="none" stroke="#A9714B" stroke-width="20"/>
<path d="M90 190 L40 230 L120 250 Z M422 190 L472 230 L392 250 Z" fill="#FFF8E7"/>
<ellipse cx="256" cy="230" rx="150" ry="140" fill="#FFF8E7"/>
{shadow("M370 130 Q420 230 370 330 Q330 360 290 365 Q360 320 380 230 Q386 170 370 130 Z", "#EBDFC0")}
<path d="M200 330 Q256 480 312 330 Z" fill="#FFF8E7"/>
<ellipse cx="256" cy="320" rx="50" ry="36" fill="#F6D3B3"/>
{eye(200, 200, 12)}{eye(312, 200, 12)}
"""
ART["ant"] = f"""
<ellipse cx="130" cy="300" rx="80" ry="64" fill="#7F5233"/>
<ellipse cx="256" cy="300" rx="60" ry="50" fill="#7F5233"/>
<circle cx="360" cy="260" r="60" fill="#7F5233"/>
<path d="M400 210 Q420 140 470 130 M370 206 Q370 130 410 100" fill="none" stroke-width="8"/>
<path d="M230 340 L200 440 M270 340 L290 440 M180 340 L130 430" fill="none" stroke-width="10"/>
{eye(376, 252, 9)}
"""
ART["camel"] = f"""
<path d="M120 460 L120 330 M200 460 L200 330 M330 460 L330 330 M410 460 L410 330" fill="none" stroke="#A9714B" stroke-width="26"/>
<path d="M90 330 Q60 190 150 200 Q190 130 250 200 Q290 130 340 200 Q380 200 440 330 Z" fill="#E0A982"/>
<path d="M400 230 Q440 120 450 80 Q500 70 500 120 Q500 160 470 200 Q460 260 440 330 Z" fill="#E0A982"/>
{eye(468, 100, 8)}
"""
ART["guitar"] = f"""
<path d="M440 50 L470 80 L330 220" fill="none" stroke="#7F5233" stroke-width="24"/>
<path d="M200 200 C140 170 60 220 80 300 C40 340 50 440 130 450 C220 470 300 400 290 340 C340 300 300 230 260 250 Z" fill="#FFC93C"/>
<circle cx="170" cy="340" r="36" fill="#2B2D42"/>
<path d="M200 300 L440 70" fill="none" stroke-width="5"/>
{shadow("M200 200 C260 250 300 230 290 340 C300 400 220 470 130 450 C220 440 280 360 250 290 Z", "#E6A800")}
"""
ART["hive"] = f"""
<path d="M110 440 Q60 300 120 220 Q130 130 256 100 Q382 130 392 220 Q452 300 402 440 Z" fill="#FFC93C"/>
{shadow("M330 120 Q392 160 392 220 Q452 300 402 440 L360 440 Q400 300 330 120 Z", "#E6A800")}
<path d="M120 220 Q256 260 392 220 M96 320 Q256 370 418 320" fill="none" stroke="#A9714B" stroke-width="10"/>
<ellipse cx="256" cy="400" rx="56" ry="50" fill="#2B2D42"/>
"""
ART["hose"] = f"""
<circle cx="180" cy="300" r="140" fill="none" stroke="#7BD389" stroke-width="40"/>
<circle cx="180" cy="300" r="140" fill="none" stroke="#2B2D42" stroke-width="4" opacity="1"/>
<path d="M300 220 L400 160 L460 190 L450 230 L360 270" fill="#9AA0A6"/>
<path d="M470 160 L500 140 M475 200 L510 200 M465 240 L500 260" fill="none" stroke="#5BC0EB" stroke-width="10"/>
"""
ART["rolling_pin"] = f"""
<rect x="110" y="190" width="292" height="130" rx="40" fill="#E0A982"/>
{shadow("M110 290 L402 290 Q402 320 362 320 L150 320 Q110 320 110 290 Z", "#BE8A62")}
<rect x="30" y="230" width="100" height="50" rx="22" fill="#A9714B"/>
<rect x="382" y="230" width="100" height="50" rx="22" fill="#A9714B"/>
"""
ART["car_horn"] = f"""
<path d="M60 200 L200 200 L400 90 L400 420 L200 310 L60 310 Z" fill="#FFC93C"/>
{shadow("M200 310 L400 420 L400 340 L270 290 Z", "#E6A800")}
<path d="M440 170 Q490 255 440 340 M470 130 Q540 255 470 380" fill="none" stroke="#5BC0EB" stroke-width="16"/>
<rect x="30" y="220" width="40" height="70" rx="10" fill="#9AA0A6"/>
"""

if __name__ == "__main__":
    run_batch(ART)
