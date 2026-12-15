from lib import eye, smile, shadow, run_batch

ART = {}


def person(skin, hair, shirt, top="", back="", w=150, hairstyle="short", glasses=False, collar=""):
    """Head and shoulders portrait. top = hat or extra drawn over the hair; back = drawn first."""
    hair_back = ""
    hair_front = ""
    if hairstyle == "short":
        hair_front = f'<path d="M158 190 Q150 80 256 76 Q362 80 354 190 Q320 140 256 146 Q192 140 158 190 Z" fill="{hair}"/>'
    elif hairstyle == "long":
        hair_back = f'<path d="M140 200 Q120 60 256 60 Q392 60 372 200 L384 360 L128 360 Z" fill="{hair}"/>'
        hair_front = f'<path d="M158 190 Q170 110 256 110 Q342 110 354 190 Q310 150 256 156 Q200 150 158 190 Z" fill="{hair}"/>'
    elif hairstyle == "bun":
        hair_back = f'<circle cx="256" cy="62" r="46" fill="{hair}"/>'
        hair_front = f'<path d="M158 190 Q150 90 256 88 Q362 90 354 190 Q320 144 256 150 Q192 144 158 190 Z" fill="{hair}"/>'
    elif hairstyle == "curly":
        hair_back = f'<g fill="{hair}"><circle cx="160" cy="150" r="50"/><circle cx="210" cy="96" r="54"/><circle cx="302" cy="96" r="54"/><circle cx="352" cy="150" r="50"/><circle cx="256" cy="84" r="54"/></g>'
    elif hairstyle == "none":
        hair_front = f'<path d="M190 120 Q256 80 322 120" fill="none" stroke="{hair}" stroke-width="10"/>'
    g = ""
    if glasses:
        g = '<circle cx="212" cy="226" r="30" fill="none"/><circle cx="300" cy="226" r="30" fill="none"/><path d="M242 226 L270 226" fill="none"/>'
    return f"""
{back}
{hair_back}
<path d="M70 500 Q70 370 256 360 Q442 370 442 500 Z" fill="{shirt}"/>
{collar}
<rect x="216" y="320" width="80" height="60" rx="20" fill="{skin}"/>
<ellipse cx="256" cy="230" rx="102" ry="110" fill="{skin}"/>
<ellipse cx="154" cy="236" rx="18" ry="26" fill="{skin}"/><ellipse cx="358" cy="236" rx="18" ry="26" fill="{skin}"/>
{hair_front}
{eye(214, 232, 12)}{eye(298, 232, 12)}
{smile(256, 284, 44)}
<circle cx="188" cy="270" r="12" fill="#FF6B6B" stroke="none"/><circle cx="324" cy="270" r="12" fill="#FF6B6B" stroke="none"/>
{g}
{top}
"""


ART["baby"] = f"""
<path d="M80 500 Q80 400 256 392 Q432 400 432 500 Z" fill="#FFF8E7"/>
<ellipse cx="256" cy="250" rx="130" ry="132" fill="#E0A982"/>
<ellipse cx="128" cy="258" rx="18" ry="24" fill="#E0A982"/><ellipse cx="384" cy="258" rx="18" ry="24" fill="#E0A982"/>
<path d="M240 130 Q256 90 290 120" fill="none" stroke="#5C3A21" stroke-width="12"/>
{eye(206, 256, 14)}{eye(306, 256, 14)}
{smile(256, 316, 50)}
<circle cx="170" cy="300" r="16" fill="#FF6B6B" stroke="none"/><circle cx="342" cy="300" r="16" fill="#FF6B6B" stroke="none"/>
"""

ART["mother"] = person("#B9764E", "#2B2D42", "#F15BB5", hairstyle="long")
ART["father"] = person("#F6D3B3", "#7F5233", "#5BC0EB", hairstyle="short", glasses=True)
ART["sister"] = person("#8A5232", "#2B2D42", "#FFC93C", hairstyle="curly")
ART["brother"] = person("#E0A982", "#5C3A21", "#7BD389", hairstyle="short")
ART["grandma"] = person("#F6D3B3", "#9AA0A6", "#9B5DE5", hairstyle="bun", glasses=True)
ART["cousin"] = person("#5C3A21", "#2B2D42", "#FF9F1C", hairstyle="curly")
ART["friend"] = person("#E0A982", "#A9714B", "#FF6B6B", hairstyle="long")
ART["teacher"] = person("#B9764E", "#2B2D42", "#7BD389", hairstyle="bun", glasses=True)
ART["doctor"] = person(
    "#8A5232", "#2B2D42", "#FFF8E7", hairstyle="short",
    top='<path d="M256 380 Q200 420 210 470" fill="none" stroke="#2B2D42" stroke-width="8"/><circle cx="210" cy="474" r="14" fill="#9AA0A6"/><path d="M236 372 L256 430 L276 372" fill="#5BC0EB"/>',
    collar='<path d="M216 366 L256 430 L296 366" fill="#5BC0EB" stroke-width="5"/>',
)
ART["firefighter"] = person(
    "#F6D3B3", "#2B2D42", "#FF6B6B", hairstyle="none",
    top='<path d="M140 190 Q150 70 256 66 Q362 70 372 190 Z" fill="#FFC93C"/><rect x="120" y="180" width="272" height="26" rx="13" fill="#FFC93C"/><circle cx="256" cy="130" r="18" fill="#FF6B6B"/>',
)
ART["police_officer"] = person(
    "#B9764E", "#2B2D42", "#5BC0EB", hairstyle="none",
    top='<path d="M150 180 Q160 90 256 86 Q352 90 362 180 Z" fill="#2B2D42"/><rect x="136" y="172" width="240" height="24" rx="12" fill="#2B2D42"/><circle cx="256" cy="130" r="16" fill="#FFC93C"/>',
    collar='<circle cx="320" cy="430" r="16" fill="#FFC93C" stroke-width="4"/>',
)
ART["astronaut"] = f"""
<path d="M70 500 Q70 380 256 370 Q442 380 442 500 Z" fill="#FFF8E7"/>
<circle cx="256" cy="230" r="150" fill="#FFF8E7"/>
<ellipse cx="256" cy="230" rx="108" ry="96" fill="#5BC0EB"/>
<ellipse cx="256" cy="240" rx="68" ry="64" fill="#E0A982"/>
{eye(232, 238, 9)}{eye(284, 238, 9)}
{smile(256, 268, 30)}
<path d="M178 170 Q196 130 240 124" fill="none" stroke="#FFFFFF" stroke-width="14"/>
<rect x="200" y="400" width="112" height="50" rx="12" fill="#FF6B6B"/>
"""

if __name__ == "__main__":
    run_batch(ART)
