from lib import eye, smile, shine, shadow, run_batch

ART = {}

ART["fish"] = f"""
<path d="M380 256 L470 180 Q490 256 470 332 Z" fill="#FF9F1C"/>
<ellipse cx="240" cy="256" rx="170" ry="120" fill="#FF9F1C"/>
{shadow("M240 336 Q380 330 408 250 Q400 360 240 376 Z", "#D98400")}
<path d="M220 140 Q250 80 300 100 Q290 130 300 150 Z" fill="#FFC93C"/>
<path d="M240 250 Q290 300 250 340" fill="none" stroke-width="5"/>
{eye(140, 230)}
{smile(120, 285, 36)}
{shine("M160 170 Q200 140 250 150", 12)}
"""

ART["sun"] = f"""
<g fill="#FFC93C">
<path d="M256 28 L284 90 L228 90 Z"/><path d="M256 484 L284 422 L228 422 Z"/>
<path d="M28 256 L90 228 L90 284 Z"/><path d="M484 256 L422 228 L422 284 Z"/>
<path d="M95 95 L153 120 L120 153 Z"/><path d="M417 417 L359 392 L392 359 Z"/>
<path d="M417 95 L392 153 L359 120 Z"/><path d="M95 417 L120 359 L153 392 Z"/>
</g>
<circle cx="256" cy="256" r="136" fill="#FFC93C"/>
{shadow("M340 170 Q410 260 340 350 Q380 260 340 170 Z", "#E6A800")}
{eye(212, 236, 12)}{eye(300, 236, 12)}
{smile(256, 280, 56)}
<circle cx="190" cy="290" r="14" fill="#FF6B6B" stroke="none" opacity="1"/><circle cx="322" cy="290" r="14" fill="#FF6B6B" stroke="none"/>
"""

ART["flower"] = f"""
<path d="M256 300 L256 470" fill="none" stroke="#55B368" stroke-width="16"/>
<path d="M256 420 C200 380 150 400 140 440 C190 460 240 450 256 420 Z" fill="#7BD389"/>
<path d="M256 380 C310 340 360 360 372 400 C320 420 270 410 256 380 Z" fill="#7BD389"/>
<g fill="#F15BB5">
<circle cx="256" cy="130" r="64"/><circle cx="350" cy="198" r="64"/><circle cx="314" cy="306" r="64"/>
<circle cx="198" cy="306" r="64"/><circle cx="162" cy="198" r="64"/>
</g>
<circle cx="256" cy="226" r="62" fill="#FFC93C"/>
{eye(234, 218, 9)}{eye(278, 218, 9)}
{smile(256, 244, 30)}
"""

ART["boat"] = f"""
<path d="M256 60 L256 330" fill="none" stroke="#A9714B" stroke-width="12"/>
<path d="M268 80 Q390 170 400 300 L268 300 Z" fill="#FFF8E7"/>
<path d="M244 120 Q150 190 120 300 L244 300 Z" fill="#FF6B6B"/>
<path d="M50 330 L462 330 Q430 440 330 440 L182 440 Q82 440 50 330 Z" fill="#A9714B"/>
{shadow("M70 372 L442 372 Q420 420 380 430 L130 430 Q90 420 70 372 Z", "#7F5233")}
<circle cx="256" cy="388" r="22" fill="#FFF8E7"/>
<path d="M30 470 Q80 440 130 470 T230 470 T330 470 T430 470 T500 460" fill="none" stroke="#5BC0EB" stroke-width="14"/>
"""

ART["train"] = f"""
<rect x="70" y="170" width="260" height="190" rx="28" fill="#FF6B6B"/>
<rect x="320" y="120" width="130" height="240" rx="24" fill="#5BC0EB"/>
<rect x="340" y="144" width="86" height="78" rx="14" fill="#FFF8E7"/>
<rect x="100" y="200" width="70" height="70" rx="12" fill="#FFF8E7"/>
<rect x="190" y="200" width="70" height="70" rx="12" fill="#FFF8E7"/>
<rect x="294" y="84" width="40" height="46" rx="8" fill="#9AA0A6"/>
<path d="M300 60 Q310 30 330 40 Q350 20 360 50" fill="none" stroke="#9AA0A6" stroke-width="10"/>
<rect x="60" y="360" width="400" height="26" rx="10" fill="#9AA0A6"/>
<circle cx="140" cy="394" r="38" fill="#2B2D42"/><circle cx="140" cy="394" r="14" fill="#FFC93C"/>
<circle cx="260" cy="394" r="38" fill="#2B2D42"/><circle cx="260" cy="394" r="14" fill="#FFC93C"/>
<circle cx="390" cy="394" r="38" fill="#2B2D42"/><circle cx="390" cy="394" r="14" fill="#FFC93C"/>
"""

ART["book"] = f"""
<path d="M60 120 Q160 90 256 130 L256 420 Q160 380 60 410 Z" fill="#5BC0EB"/>
<path d="M452 120 Q352 90 256 130 L256 420 Q352 380 452 410 Z" fill="#3A9BC9"/>
<path d="M78 138 Q160 116 240 148 L240 396 Q160 368 78 388 Z" fill="#FFF8E7" stroke-width="4"/>
<path d="M434 138 Q352 116 272 148 L272 396 Q352 368 434 388 Z" fill="#FFF8E7" stroke-width="4"/>
<path d="M110 190 Q160 176 210 198 M110 230 Q160 216 210 238 M110 270 Q160 256 210 278" fill="none" stroke="#9AA0A6" stroke-width="5"/>
<path d="M300 198 Q352 176 402 190 M300 238 Q352 216 402 230" fill="none" stroke="#9AA0A6" stroke-width="5"/>
"""

ART["car"] = f"""
<path d="M70 300 L90 230 Q100 200 140 200 L190 200 Q210 140 260 140 L330 140 Q370 140 390 200 L420 210 Q450 220 450 260 L450 330 L70 330 Z" fill="#FF6B6B"/>
{shadow("M70 290 L450 290 L450 330 L70 330 Z", "#D94F4F")}
<path d="M215 205 Q228 164 262 164 L322 164 Q348 164 360 205 Z" fill="#FFF8E7"/>
<path d="M290 164 L290 205" fill="none" stroke-width="5"/>
<circle cx="440" cy="270" r="16" fill="#FFC93C"/>
<circle cx="150" cy="350" r="52" fill="#2B2D42"/><circle cx="150" cy="350" r="22" fill="#9AA0A6"/>
<circle cx="370" cy="350" r="52" fill="#2B2D42"/><circle cx="370" cy="350" r="22" fill="#9AA0A6"/>
"""

ART["cow"] = f"""
<path d="M110 120 Q60 90 50 130 Q50 170 110 170 Z" fill="#FFF8E7"/>
<path d="M402 120 Q452 90 462 130 Q462 170 402 170 Z" fill="#FFF8E7"/>
<path d="M150 80 L130 40 M362 80 L382 40" fill="none" stroke="#A9714B" stroke-width="14"/>
<rect x="110" y="70" width="292" height="270" rx="120" fill="#FFF8E7"/>
<path d="M300 76 Q400 80 402 200 Q330 190 300 76 Z" fill="#2B2D42" stroke="none"/>
<path d="M110 160 Q130 90 200 76 Q160 150 110 160 Z" fill="#2B2D42" stroke="none"/>
<rect x="150" y="250" width="212" height="130" rx="60" fill="#F15BB5"/>
<circle cx="214" cy="315" r="16" fill="#2B2D42" stroke="none"/><circle cx="298" cy="315" r="16" fill="#2B2D42" stroke="none"/>
{eye(188, 190, 13)}{eye(324, 190, 13)}
"""

ART["leaf"] = f"""
<path d="M256 450 L256 360" fill="none" stroke="#A9714B" stroke-width="14"/>
<path d="M256 380 C90 360 70 170 256 62 C442 170 422 360 256 380 Z" fill="#7BD389"/>
{shadow("M256 380 C422 360 442 170 256 62 C330 190 330 300 256 380 Z", "#55B368")}
<path d="M256 370 L256 130 M256 300 L190 240 M256 300 L322 240 M256 220 L204 170 M256 220 L308 170" fill="none" stroke="#55B368" stroke-width="7"/>
"""

ART["umbrella"] = f"""
<path d="M256 220 L256 400 Q256 450 206 440" fill="none" stroke="#A9714B" stroke-width="16"/>
<path d="M50 240 Q60 80 256 70 Q452 80 462 240 Q420 200 384 240 Q346 200 320 240 Q290 200 256 240 Q222 200 192 240 Q166 200 128 240 Q92 200 50 240 Z" fill="#FF6B6B"/>
<path d="M256 70 Q200 130 192 240 M256 70 Q312 130 320 240" fill="none" stroke-width="5"/>
{shadow("M256 70 Q312 130 320 240 Q346 200 384 240 Q420 200 462 240 Q452 80 256 70 Z", "#D94F4F")}
<circle cx="256" cy="62" r="12" fill="#A9714B"/>
"""

ART["drum"] = f"""
<ellipse cx="256" cy="150" rx="180" ry="56" fill="#FFF8E7"/>
<path d="M76 150 L76 340 Q76 396 256 396 Q436 396 436 340 L436 150 Q436 206 256 206 Q76 206 76 150 Z" fill="#FF6B6B"/>
{shadow("M360 200 L436 150 L436 340 Q436 380 360 392 Z", "#D94F4F")}
<path d="M110 190 L180 380 M180 200 L256 392 M256 206 L330 388 M330 200 L402 340" fill="none" stroke="#FFC93C" stroke-width="10"/>
<path d="M400 40 L270 150 M110 40 L240 150" fill="none" stroke="#A9714B" stroke-width="16"/>
<circle cx="404" cy="38" r="20" fill="#A9714B"/><circle cx="108" cy="38" r="20" fill="#A9714B"/>
"""

ART["plane"] = f"""
<path d="M60 250 Q60 200 140 200 L400 200 Q480 200 460 260 Q440 300 380 300 L140 300 Q60 300 60 250 Z" fill="#FFF8E7"/>
{shadow("M80 270 L450 270 Q430 300 380 300 L140 300 Q80 300 80 270 Z", "#EBDFC0")}
<path d="M200 200 L270 80 L330 80 L300 200 Z" fill="#5BC0EB"/>
<path d="M200 300 L270 420 L330 420 L300 300 Z" fill="#3A9BC9"/>
<path d="M60 220 L40 130 L100 130 L130 200 Z" fill="#FF6B6B"/>
<circle cx="360" cy="248" r="20" fill="#5BC0EB"/><circle cx="300" cy="248" r="20" fill="#5BC0EB"/><circle cx="240" cy="248" r="20" fill="#5BC0EB"/>
<circle cx="420" cy="240" r="16" fill="#5BC0EB"/>
"""

ART["starfish"] = f"""
<path d="M256 50 L312 190 L462 198 L346 292 L386 440 L256 358 L126 440 L166 292 L50 198 L200 190 Z" fill="#FF9F1C"/>
{shadow("M312 190 L462 198 L346 292 L386 440 L300 384 Q330 280 312 190 Z", "#D98400")}
<circle cx="256" cy="120" r="9" fill="#FFC93C" stroke="none"/><circle cx="256" cy="168" r="9" fill="#FFC93C" stroke="none"/>
<circle cx="110" cy="206" r="9" fill="#FFC93C" stroke="none"/><circle cx="400" cy="206" r="9" fill="#FFC93C" stroke="none"/>
{eye(222, 250, 12)}{eye(290, 250, 12)}
{smile(256, 284, 40)}
"""

ART["bus"] = f"""
<rect x="50" y="110" width="412" height="260" rx="40" fill="#FFC93C"/>
{shadow("M50 310 L462 310 L462 330 Q462 370 422 370 L90 370 Q50 370 50 330 Z", "#E6A800")}
<rect x="76" y="140" width="84" height="90" rx="12" fill="#FFF8E7"/>
<rect x="176" y="140" width="84" height="90" rx="12" fill="#FFF8E7"/>
<rect x="276" y="140" width="84" height="90" rx="12" fill="#FFF8E7"/>
<rect x="376" y="140" width="60" height="150" rx="12" fill="#5BC0EB"/>
<path d="M76 262 L340 262" fill="none" stroke="#FF6B6B" stroke-width="12"/>
<circle cx="150" cy="380" r="46" fill="#2B2D42"/><circle cx="150" cy="380" r="18" fill="#9AA0A6"/>
<circle cx="372" cy="380" r="46" fill="#2B2D42"/><circle cx="372" cy="380" r="18" fill="#9AA0A6"/>
"""

ART["toothbrush"] = f"""
<path d="M110 440 L360 190" fill="none" stroke="#2B2D42" stroke-width="64"/>
<path d="M110 440 L360 190" fill="none" stroke="#5BC0EB" stroke-width="52"/>
<g transform="rotate(-45 380 150)"><rect x="330" y="100" width="130" height="60" rx="14" fill="#FFF8E7"/>
<path d="M350 100 L350 56 M378 100 L378 56 M406 100 L406 56 M434 100 L434 56" fill="none" stroke="#FFFFFF" stroke-width="12"/>
<path d="M350 100 L350 56 M378 100 L378 56 M406 100 L406 56 M434 100 L434 56" fill="none" stroke="#2B2D42" stroke-width="4" opacity="1"/></g>
<circle cx="150" cy="400" r="12" fill="#FFFFFF" stroke="none"/>
"""

ART["moon"] = f"""
<path d="M330 60 C170 60 70 180 90 320 C110 440 240 480 340 440 C250 420 190 340 200 250 C210 160 260 100 330 60 Z" fill="#FFC93C"/>
{shadow("M340 440 C250 420 190 340 200 250 C190 340 250 410 340 440 Z", "#E6A800")}
{eye(182, 290, 11)}
{smile(166, 332, 30)}
<circle cx="150" cy="220" r="18" fill="#E6A800" stroke-width="4"/>
<path d="M400 140 L412 170 L444 174 L420 194 L428 226 L400 208 L372 226 L380 194 L356 174 L388 170 Z" fill="#FFC93C"/>
"""

ART["balloon"] = f"""
<path d="M256 450 Q230 400 270 370 Q296 340 250 320" fill="none" stroke-width="5"/>
<path d="M256 330 L232 362 L280 362 Z" fill="#CC3F93"/>
<path d="M256 330 C120 300 110 70 256 60 C402 70 392 300 256 330 Z" fill="#F15BB5"/>
{shadow("M256 330 C392 300 402 70 256 60 C330 130 340 260 256 330 Z", "#CC3F93")}
{shine("M180 140 Q190 100 224 90", 16)}
"""

ART["cloud"] = f"""
<path d="M130 380 C50 380 40 280 120 270 C110 170 220 130 270 190 C310 130 420 160 410 250 C480 260 480 380 400 380 Z" fill="#FFF8E7"/>
{shadow("M130 380 L400 380 C440 380 460 350 456 320 C420 350 300 350 130 380 Z", "#EBDFC0")}
{eye(206, 276, 12)}{eye(310, 276, 12)}
{smile(258, 314, 44)}
"""

ART["bicycle"] = f"""
<circle cx="120" cy="350" r="84" fill="none" stroke-width="16"/>
<circle cx="392" cy="350" r="84" fill="none" stroke-width="16"/>
<circle cx="120" cy="350" r="10" fill="#FFC93C"/><circle cx="392" cy="350" r="10" fill="#FFC93C"/>
<path d="M120 350 L220 210 L330 210 L392 350 M220 210 L250 350 L120 350 M250 350 L330 210" fill="none" stroke="#FF6B6B" stroke-width="16"/>
<path d="M330 210 L310 150 L360 140" fill="none" stroke="#2B2D42" stroke-width="12"/>
<path d="M190 210 L260 210" fill="none" stroke="#2B2D42" stroke-width="22"/>
<circle cx="250" cy="350" r="22" fill="#FFC93C"/>
"""

ART["bread"] = f"""
<path d="M80 250 C40 190 90 110 180 110 L340 110 C430 110 480 190 440 250 L440 390 Q440 420 410 420 L110 420 Q80 420 80 390 Z" fill="#A9714B"/>
<path d="M110 240 L110 380 Q110 392 122 392 L398 392 Q410 392 410 380 L410 240 Z" fill="#F6D3B3" stroke-width="4" opacity="1"/>
{shadow("M360 130 C430 130 470 190 440 250 L440 390 Q440 420 410 420 L380 420 Q420 400 420 340 Q440 200 360 130 Z", "#7F5233")}
<path d="M150 150 Q200 130 250 150 M290 150 Q330 130 370 150" fill="none" stroke="#FFC93C" stroke-width="10"/>
"""

ART["rocket"] = f"""
<path d="M256 40 C340 100 360 220 340 340 L172 340 C152 220 172 100 256 40 Z" fill="#FFF8E7"/>
{shadow("M256 40 C340 100 360 220 340 340 L290 340 C310 220 300 100 256 40 Z", "#EBDFC0")}
<path d="M172 260 L90 360 L90 430 L172 380 Z" fill="#FF6B6B"/>
<path d="M340 260 L422 360 L422 430 L340 380 Z" fill="#FF6B6B"/>
<circle cx="256" cy="200" r="42" fill="#5BC0EB"/>
{shine("M236 186 Q244 172 258 170", 8)}
<path d="M200 340 L312 340 L290 380 L222 380 Z" fill="#9AA0A6"/>
<path d="M256 380 C210 420 230 470 256 490 C282 470 302 420 256 380 Z" fill="#FF9F1C"/>
<path d="M256 410 C240 436 246 456 256 466 C266 456 272 436 256 410 Z" fill="#FFC93C" stroke="none"/>
"""

ART["lion"] = f"""
<g fill="#FF9F1C"><circle cx="256" cy="250" r="190"/></g>
{shadow("M256 440 C130 440 70 330 76 230 C90 380 180 410 256 410 C340 410 420 380 436 230 C442 330 382 440 256 440 Z", "#D98400")}
<circle cx="130" cy="130" r="40" fill="#FFC93C"/><circle cx="382" cy="130" r="40" fill="#FFC93C"/>
<circle cx="256" cy="268" r="136" fill="#FFC93C"/>
{eye(206, 240, 15)}{eye(306, 240, 15)}
<path d="M226 290 Q256 270 286 290 Q276 322 256 322 Q236 322 226 290 Z" fill="#A9714B"/>
<path d="M256 322 L256 346 M256 346 Q226 372 204 350 M256 346 Q286 372 308 350" fill="none" stroke-width="5"/>
<circle cx="170" cy="300" r="14" fill="#FF6B6B" stroke="none"/><circle cx="342" cy="300" r="14" fill="#FF6B6B" stroke="none"/>
"""

ART["owl"] = f"""
<path d="M110 130 L130 60 L200 110 Z M402 130 L382 60 L312 110 Z" fill="#A9714B"/>
<ellipse cx="256" cy="270" rx="170" ry="190" fill="#A9714B"/>
{shadow("M380 140 Q440 280 380 400 Q300 460 256 460 Q380 420 410 300 Q420 220 380 140 Z", "#7F5233")}
<ellipse cx="256" cy="350" rx="100" ry="100" fill="#F6D3B3"/>
<path d="M200 330 L220 350 M256 320 L256 346 M312 330 L292 350 M220 390 L240 404 M290 390 L270 404" fill="none" stroke="#E0A982" stroke-width="6"/>
<circle cx="196" cy="220" r="62" fill="#FFF8E7"/><circle cx="316" cy="220" r="62" fill="#FFF8E7"/>
{eye(204, 224, 24)}{eye(308, 224, 24)}
<path d="M236 262 L276 262 L256 300 Z" fill="#FF9F1C"/>
<path d="M130 330 Q60 360 90 430 Q150 410 160 340 Z M382 330 Q452 360 422 430 Q362 410 352 340 Z" fill="#7F5233"/>
"""

ART["monkey"] = f"""
<circle cx="90" cy="230" r="54" fill="#A9714B"/><circle cx="422" cy="230" r="54" fill="#A9714B"/>
<circle cx="90" cy="230" r="28" fill="#F6D3B3" stroke-width="4"/><circle cx="422" cy="230" r="28" fill="#F6D3B3" stroke-width="4"/>
<ellipse cx="256" cy="240" rx="172" ry="180" fill="#A9714B"/>
{shadow("M390 120 Q440 240 390 370 Q330 420 256 420 Q370 380 396 250 Q404 180 390 120 Z", "#7F5233")}
<path d="M256 150 C160 130 120 220 150 290 C170 360 230 392 256 392 C282 392 342 360 362 290 C392 220 352 130 256 150 Z" fill="#F6D3B3"/>
{eye(206, 240, 15)}{eye(306, 240, 15)}
<circle cx="238" cy="300" r="7" fill="#2B2D42" stroke="none"/><circle cx="274" cy="300" r="7" fill="#2B2D42" stroke="none"/>
{smile(256, 332, 70)}
"""

if __name__ == "__main__":
    run_batch(ART)
