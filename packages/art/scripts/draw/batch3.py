from lib import eye, smile, shine, shadow, run_batch

ART = {}

ART["dog"] = f"""
<path d="M110 150 C50 150 40 270 90 320 C120 300 130 220 130 170 Z M402 150 C462 150 472 270 422 320 C392 300 382 220 382 170 Z" fill="#7F5233"/>
<ellipse cx="256" cy="250" rx="160" ry="160" fill="#E0A982"/>
{shadow("M380 140 Q430 250 380 360 Q320 410 256 410 Q360 370 390 260 Q396 190 380 140 Z", "#BE8A62")}
<ellipse cx="256" cy="320" rx="86" ry="66" fill="#FFF8E7"/>
<ellipse cx="256" cy="290" rx="34" ry="24" fill="#2B2D42"/>
<path d="M256 314 L256 340 M256 340 Q230 366 206 346 M256 340 Q282 366 306 346" fill="none" stroke-width="5"/>
<path d="M240 366 Q256 420 272 366 Z" fill="#F15BB5"/>
{eye(198, 220, 14)}{eye(314, 220, 14)}
"""

ART["cat"] = f"""
<path d="M110 220 L100 70 L210 140 Z M402 220 L412 70 L302 140 Z" fill="#FF9F1C"/>
<path d="M126 190 L120 110 L180 150 Z M386 190 L392 110 L332 150 Z" fill="#F15BB5" stroke="none"/>
<ellipse cx="256" cy="270" rx="176" ry="150" fill="#FF9F1C"/>
{shadow("M390 170 Q450 270 390 370 Q330 410 256 420 Q370 380 400 280 Q410 220 390 170 Z", "#D98400")}
<path d="M240 130 L240 170 M272 130 L272 170 M256 124 L256 160" fill="none" stroke="#D98400" stroke-width="8"/>
{eye(196, 250, 14)}{eye(316, 250, 14)}
<path d="M240 296 L272 296 L256 314 Z" fill="#F15BB5"/>
<path d="M256 314 Q232 342 210 322 M256 314 Q280 342 302 322" fill="none" stroke-width="5"/>
<path d="M130 290 L60 280 M130 316 L64 332 M382 290 L452 280 M382 316 L448 332" fill="none" stroke-width="4"/>
"""

ART["rabbit"] = f"""
<path d="M190 200 C150 100 150 20 196 24 C240 28 240 120 226 200 Z M322 200 C362 100 362 20 316 24 C272 28 272 120 286 200 Z" fill="#FFF8E7"/>
<path d="M190 180 C170 110 176 60 196 56 C214 60 212 120 210 180 Z M322 180 C342 110 336 60 316 56 C298 60 300 120 302 180 Z" fill="#F15BB5" stroke="none"/>
<ellipse cx="256" cy="320" rx="170" ry="150" fill="#FFF8E7"/>
{shadow("M390 230 Q440 330 380 410 Q320 462 256 470 Q370 420 396 330 Q404 280 390 230 Z", "#EBDFC0")}
{eye(200, 300, 14)}{eye(312, 300, 14)}
<path d="M240 340 L272 340 L256 358 Z" fill="#F15BB5"/>
<path d="M256 358 Q232 386 210 366 M256 358 Q280 386 302 366" fill="none" stroke-width="5"/>
<circle cx="164" cy="350" r="16" fill="#F15BB5" stroke="none"/><circle cx="348" cy="350" r="16" fill="#F15BB5" stroke="none"/>
"""

ART["puppy"] = ART["dog"]
ART["kitten"] = ART["cat"]

ART["bird"] = f"""
<path d="M70 290 L10 330 L90 340 Z" fill="#5BC0EB"/>
<ellipse cx="260" cy="290" rx="190" ry="150" fill="#5BC0EB"/>
{shadow("M120 390 Q260 460 400 380 Q340 450 260 440 Q170 440 120 390 Z", "#3A9BC9")}
<path d="M120 290 Q200 190 300 290 Q220 370 120 290 Z" fill="#3A9BC9"/>
<circle cx="390" cy="230" r="76" fill="#5BC0EB"/>
<path d="M440 220 L500 240 L440 262 Z" fill="#FFC93C"/>
{eye(396, 214, 13)}
<path d="M240 440 L240 480 M290 440 L290 480" fill="none" stroke="#FF9F1C" stroke-width="10"/>
"""

ART["turtle"] = f"""
<ellipse cx="256" cy="320" rx="180" ry="110" fill="#7BD389"/>
<path d="M70 300 Q60 220 150 190 Q256 160 362 190 Q452 220 442 300 Z" fill="#55B368"/>
<path d="M70 300 Q60 220 150 190 Q256 160 362 190 Q452 220 442 300 Z" fill="none"/>
<path d="M180 200 L200 300 M256 175 L256 300 M332 200 L312 300" fill="none" stroke="#7BD389" stroke-width="8"/>
<circle cx="440" cy="260" r="52" fill="#7BD389"/>
{eye(454, 250, 11)}
{smile(450, 282, 30)}
<ellipse cx="150" cy="420" rx="40" ry="30" fill="#7BD389"/><ellipse cx="350" cy="420" rx="40" ry="30" fill="#7BD389"/>
"""

ART["sheep"] = f"""
<g fill="#FFF8E7"><circle cx="150" cy="230" r="80"/><circle cx="256" cy="180" r="90"/><circle cx="362" cy="230" r="80"/><circle cx="190" cy="330" r="80"/><circle cx="322" cy="330" r="80"/></g>
<path d="M200 260 Q256 220 312 260 Q330 360 256 400 Q182 360 200 260 Z" fill="#2B2D42"/>
<ellipse cx="256" cy="320" rx="64" ry="76" fill="#9AA0A6" stroke="none"/>
{eye(230, 300, 10)}{eye(282, 300, 10)}
<ellipse cx="256" cy="350" rx="16" ry="10" fill="#F15BB5" stroke="none"/>
<path d="M190 250 Q150 230 120 280 Q150 300 196 290 Z M322 250 Q362 230 392 280 Q362 300 316 290 Z" fill="#2B2D42"/>
"""

ART["giraffe"] = f"""
<path d="M200 480 L200 260 Q200 130 230 90 L330 90 Q340 250 320 480 Z" fill="#FFC93C"/>
<ellipse cx="290" cy="90" rx="110" ry="80" fill="#FFC93C"/>
<path d="M240 30 L240 -0 M330 30 L336 0" fill="none" stroke-width="10"/>
<circle cx="236" cy="22" r="16" fill="#A9714B"/><circle cx="338" cy="22" r="16" fill="#A9714B"/>
<g fill="#A9714B" stroke="none"><circle cx="240" cy="230" r="22"/><circle cx="290" cy="330" r="26"/><circle cx="240" cy="410" r="20"/><circle cx="300" cy="190" r="16"/></g>
<ellipse cx="350" cy="120" rx="56" ry="40" fill="#F6D3B3"/>
{eye(280, 78, 12)}
<circle cx="340" cy="120" r="6" fill="#2B2D42" stroke="none"/><circle cx="372" cy="120" r="6" fill="#2B2D42" stroke="none"/>
"""

ART["elephant"] = f"""
<path d="M70 200 C0 200 0 340 90 340 C130 320 130 230 110 200 Z" fill="#9AA0A6"/>
<ellipse cx="260" cy="250" rx="180" ry="170" fill="#9AA0A6"/>
{shadow("M390 130 Q450 250 390 370 Q330 420 260 420 Q380 380 400 260 Q410 190 390 130 Z", "#7B8087")}
<path d="M360 200 C460 190 480 330 420 380 C400 400 372 380 392 360 C420 330 400 260 360 260 Z" fill="#9AA0A6"/>
<path d="M240 330 C230 420 280 480 330 440 L346 410" fill="none" stroke-width="0"/>
{eye(300, 200, 14)}
<path d="M340 230 Q352 270 330 300" fill="none" stroke-width="5"/>
<circle cx="180" cy="300" r="26" fill="#F15BB5" stroke="none"/>
"""

ART["octopus"] = f"""
<path d="M110 300 C60 380 80 450 130 440 C160 430 140 390 170 380 Z M170 340 C150 440 180 480 220 470 C250 460 220 420 250 400 Z M342 340 C362 440 332 480 292 470 C262 460 292 420 262 400 Z M402 300 C452 380 432 450 382 440 C352 430 372 390 342 380 Z" fill="#9B5DE5"/>
<ellipse cx="256" cy="220" rx="150" ry="160" fill="#9B5DE5"/>
{shadow("M370 110 Q420 220 360 330 Q300 370 256 380 Q350 330 380 230 Q390 170 370 110 Z", "#7A3FC2")}
{eye(206, 220, 16)}{eye(306, 220, 16)}
{smile(256, 280, 60)}
<circle cx="170" cy="270" r="14" fill="#F15BB5" stroke="none"/><circle cx="342" cy="270" r="14" fill="#F15BB5" stroke="none"/>
"""

ART["bee"] = f"""
<ellipse cx="190" cy="140" rx="60" ry="90" fill="#FFF8E7" transform="rotate(-25 190 140)"/>
<ellipse cx="322" cy="140" rx="60" ry="90" fill="#FFF8E7" transform="rotate(25 322 140)"/>
<ellipse cx="256" cy="300" rx="170" ry="130" fill="#FFC93C"/>
<path d="M200 190 Q170 300 200 410 L240 420 Q210 300 240 180 Z M300 180 Q330 300 300 420 L340 410 Q370 300 340 190 Z" fill="#2B2D42"/>
{eye(160, 270, 13)}
{smile(150, 316, 30)}
<path d="M426 300 L476 300" fill="none" stroke-width="10"/>
<path d="M130 220 Q110 160 90 150 M170 200 Q170 140 150 120" fill="none" stroke-width="6"/>
"""

ART["tree"] = f"""
<path d="M216 480 L226 300 L286 300 L296 480 Z" fill="#A9714B"/>
<g fill="#7BD389"><circle cx="256" cy="120" r="100"/><circle cx="150" cy="230" r="100"/><circle cx="362" cy="230" r="100"/><circle cx="256" cy="260" r="90"/></g>
<path d="M330 80 Q440 140 420 260 Q400 300 350 310 Q420 230 330 80 Z" fill="#55B368" stroke="none"/>
"""

ART["heart"] = f"""
<path d="M256 450 C100 340 40 240 70 160 C100 80 220 70 256 160 C292 70 412 80 442 160 C472 240 412 340 256 450 Z" fill="#FF6B6B"/>
{shadow("M360 110 Q470 180 420 300 Q380 380 256 450 Q400 340 410 230 Q412 150 360 110 Z", "#D94F4F")}
{shine("M110 190 Q120 130 180 110", 16)}
"""

ART["rainbow"] = f"""
<path d="M40 420 C40 200 140 90 256 90 C372 90 472 200 472 420 L402 420 C402 250 340 160 256 160 C172 160 110 250 110 420 Z" fill="#FF6B6B"/>
<path d="M110 420 C110 250 172 160 256 160 C340 160 402 250 402 420 L346 420 C346 290 310 216 256 216 C202 216 166 290 166 420 Z" fill="#FFC93C"/>
<path d="M166 420 C166 290 202 216 256 216 C310 216 346 290 346 420 L290 420 C290 330 276 272 256 272 C236 272 222 330 222 420 Z" fill="#5BC0EB"/>
<ellipse cx="90" cy="430" rx="70" ry="36" fill="#FFF8E7"/><ellipse cx="422" cy="430" rx="70" ry="36" fill="#FFF8E7"/>
"""

ART["snow"] = f"""
<circle cx="256" cy="360" r="110" fill="#FFF8E7"/><circle cx="256" cy="200" r="80" fill="#FFF8E7"/>
{shadow("M330 210 Q350 150 300 130 Q360 150 340 240 Z", "#EBDFC0")}
{eye(228, 190, 9)}{eye(284, 190, 9)}
<path d="M256 210 L310 224 L256 236 Z" fill="#FF9F1C"/>
<circle cx="256" cy="320" r="10" fill="#2B2D42"/><circle cx="256" cy="360" r="10" fill="#2B2D42"/><circle cx="256" cy="400" r="10" fill="#2B2D42"/>
<path d="M190 130 L322 130 L312 70 L200 70 Z" fill="#2B2D42"/><rect x="176" y="124" width="160" height="22" rx="8" fill="#FF6B6B"/>
"""

ART["shoe"] = f"""
<path d="M70 400 L70 140 C70 110 130 100 150 130 C180 190 230 230 300 240 C400 250 450 300 450 370 L450 400 Z" fill="#FF6B6B"/>
{shadow("M70 360 L450 350 L450 400 L70 400 Z", "#D94F4F")}
<rect x="52" y="394" width="418" height="48" rx="22" fill="#FFF8E7"/>
<path d="M170 190 L210 170 M200 226 L240 206 M236 250 L276 232" fill="none" stroke="#FFF8E7" stroke-width="12"/>
<circle cx="110" cy="300" r="14" fill="#FFC93C" stroke-width="4"/>
"""

# an open box (flaps out, dark inside), so "put the ball IN the box" is easy to see (activity upgrade)
ART["box"] = f"""
<path d="M60 176 L256 106 L222 44 L28 112 Z" fill="#B9764E"/>
<path d="M256 106 L452 176 L484 112 L290 44 Z" fill="#D9B08C"/>
<path d="M60 176 L256 106 L452 176 L256 246 Z" fill="#5C3A21"/>
<path d="M60 176 L256 106 L452 176 L420 188 L256 130 L92 188 Z" fill="#3F2814" stroke="none"/>
<path d="M60 176 L256 246 L256 462 L60 384 Z" fill="#7F5233"/>
<path d="M452 176 L256 246 L256 462 L452 384 Z" fill="#A9714B"/>
<path d="M60 176 L256 246 L204 302 L12 232 Z" fill="#D9B08C"/>
<path d="M256 246 L452 176 L500 232 L308 302 Z" fill="#B9764E"/>
"""

ART["teeth"] = f"""
<path d="M50 200 Q256 80 462 200 Q480 280 440 340 Q256 440 72 340 Q32 280 50 200 Z" fill="#FF6B6B"/>
<path d="M90 220 Q256 130 422 220 Q430 270 410 300 Q256 380 102 300 Q82 270 90 220 Z" fill="#FFF8E7"/>
<path d="M170 190 L170 320 M256 170 L256 340 M342 190 L342 320" fill="none" stroke-width="5"/>
<path d="M90 260 Q256 350 422 260" fill="none" stroke-width="5"/>
"""

ART["grapes"] = f"""
<path d="M256 120 Q256 70 290 50" fill="none" stroke="#A9714B" stroke-width="14"/>
<path d="M270 90 C310 30 380 40 400 80 C350 110 300 120 270 90 Z" fill="#7BD389"/>
<g fill="#9B5DE5"><circle cx="170" cy="190" r="54"/><circle cx="256" cy="190" r="54"/><circle cx="342" cy="190" r="54"/><circle cx="212" cy="290" r="54"/><circle cx="300" cy="290" r="54"/><circle cx="256" cy="390" r="54"/></g>
{shine("M150 170 Q158 150 178 144", 10)}{shine("M236 170 Q244 150 264 144", 10)}{shine("M192 270 Q200 250 220 244", 10)}
"""

ART["milk"] = f"""
<path d="M140 150 L372 150 L392 460 L120 460 Z" fill="#FFF8E7"/>
<path d="M140 150 L256 70 L372 150 Z" fill="#5BC0EB"/>
{shadow("M330 150 L372 150 L392 460 L340 460 Z", "#EBDFC0")}
<rect x="150" y="250" width="212" height="130" rx="24" fill="#5BC0EB"/>
<circle cx="256" cy="315" r="40" fill="#FFF8E7"/>
{smile(256, 315, 36)}
"""

ART["doll"] = f"""
<path d="M120 200 Q110 60 256 50 Q402 60 392 200 Q330 150 256 160 Q180 150 120 200 Z" fill="#5C3A21"/>
<circle cx="256" cy="210" r="96" fill="#E0A982"/>
{eye(222, 210, 11)}{eye(290, 210, 11)}
{smile(256, 250, 30)}
<path d="M170 330 L342 330 L400 470 L112 470 Z" fill="#F15BB5"/>
<path d="M200 330 L200 300 M312 330 L312 300" fill="none" stroke-width="22"/>
<circle cx="210" cy="240" r="9" fill="#FF6B6B" stroke="none"/><circle cx="302" cy="240" r="9" fill="#FF6B6B" stroke="none"/>
"""

ART["block"] = f"""
<path d="M70 170 L256 100 L442 170 L256 240 Z" fill="#FFC93C"/>
<path d="M70 170 L256 240 L256 450 L70 380 Z" fill="#5BC0EB"/>
<path d="M442 170 L256 240 L256 450 L442 380 Z" fill="#3A9BC9"/>
<circle cx="256" cy="170" r="22" fill="#E6A800" stroke-width="4"/>
"""

ART["crayon"] = f"""
<path d="M130 400 L330 200 L380 250 L180 450 L110 460 Z" fill="#FF6B6B"/>
{shadow("M180 450 L380 250 L350 220 L160 410 Z", "#D94F4F")}
<path d="M330 200 L400 130 L450 180 L380 250 Z" fill="#FFF8E7"/>
<path d="M400 130 L440 90 Q470 100 470 130 L450 180 Z" fill="#FF6B6B"/>
<path d="M130 400 L110 460 L170 440 Z" fill="#FFC93C"/>
"""

ART["water_bottle"] = f"""
<rect x="210" y="40" width="92" height="60" rx="12" fill="#FF6B6B"/>
<path d="M224 100 L288 100 L300 150 Q360 180 360 250 L360 440 Q360 470 330 470 L182 470 Q152 470 152 440 L152 250 Q152 180 212 150 Z" fill="#5BC0EB"/>
{shadow("M310 160 Q360 190 360 250 L360 440 Q360 470 330 470 L300 470 Q330 440 320 340 Z", "#3A9BC9")}
<path d="M152 300 Q256 330 360 300 L360 390 Q256 420 152 390 Z" fill="#FFF8E7" stroke-width="4"/>
{shine("M190 230 L190 280", 12)}
"""

ART["basket"] = f"""
<path d="M110 220 Q256 -20 402 220" fill="none" stroke="#A9714B" stroke-width="22"/>
<path d="M60 220 L452 220 L410 440 Q404 470 370 470 L142 470 Q108 470 102 440 Z" fill="#A9714B"/>
{shadow("M380 225 L452 220 L410 440 Q404 470 370 470 L340 470 Q380 400 380 225 Z", "#7F5233")}
<path d="M80 290 L432 290 M96 360 L416 360 M180 224 L170 468 M256 224 L256 468 M332 224 L342 468" fill="none" stroke="#7F5233" stroke-width="7"/>
"""

if __name__ == "__main__":
    run_batch(ART)
