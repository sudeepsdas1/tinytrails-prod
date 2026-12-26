"""Body-part drawings (activity upgrade): a child's face or a whole child with the named part inside a
yellow ring, so "nose" or "knee" is the part on a person, not a shape on its own.
Run from this folder: python body_parts.py"""
import os
from lib import ROOT
OUT = ROOT / "art" / "body"
INK = '#2B2D42'; SKIN = '#E0A982'; SKIN_D = '#BE8A62'; HAIR = '#5C3A21'; CHEEK = '#FF6B6B'
SHIRT = '#5BC0EB'; SHORTS = '#FFC93C'; SHOE = '#FF6B6B'

def svg(body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n'
            f'<g stroke="{INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">\n'
            + body + '</g>\n</svg>\n')

def glow(cx, cy, r, rays=True, tint=True):
    """A see-through yellow ring drawn over the part, so it is never hidden. Without `tint` the
    inside stays clear, so the part keeps its own colour (the nose)."""
    out = (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#FFC93C" opacity=".35" stroke="none"/>\n' if tint else '')
    out += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#FFC93C" stroke-width="10"/>\n'
    if rays:
        for dx, dy in ((0, -1), (0.8, -0.6), (-0.8, -0.6)):
            x1, y1 = cx + dx * (r + 14), cy + dy * (r + 14)
            x2, y2 = cx + dx * (r + 36), cy + dy * (r + 36)
            out += f'<path d="M{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}" fill="none" stroke="#FFC93C" stroke-width="10"/>\n'
    return out

# ---------- face ----------
def face(highlight=None):
    b = ''
    # ears
    ear = lambda x, flip: (f'<ellipse cx="{x}" cy="270" rx="36" ry="46" fill="{SKIN}"/>\n'
                           f'<path d="M{x + 12*flip} 252 Q{x - 8*flip} 270 {x + 10*flip} 290" fill="none" stroke="{SKIN_D}" stroke-width="8"/>\n')
    b += ear(92, 1) + ear(420, -1)
    b += f'<ellipse cx="256" cy="264" rx="168" ry="172" fill="{SKIN}"/>\n'
    b += (f'<path d="M92 236 C88 118 168 74 256 74 C344 74 424 118 420 236 C392 178 334 150 300 170 '
          f'C268 140 204 150 184 192 C152 172 112 198 92 236 Z" fill="{HAIR}"/>\n')
    for x in (196, 316):
        b += f'<ellipse cx="{x}" cy="254" rx="16" ry="20" fill="{INK}" stroke="none"/>\n'
        b += f'<circle cx="{x + 6}" cy="246" r="6" fill="#FFFFFF" stroke="none"/>\n'
    b += f'<circle cx="160" cy="318" r="24" fill="{CHEEK}" opacity=".6" stroke="none"/>\n'
    b += f'<circle cx="352" cy="318" r="24" fill="{CHEEK}" opacity=".6" stroke="none"/>\n'
    if highlight == 'nose':
        # a real cartoon nose in the face's own skin colour: a soft bridge line, two little
        # wings, a round tip with a shine, and two small nostrils underneath
        b += f'<path d="M250 272 Q245 290 240 302" fill="none" stroke="{SKIN_D}" stroke-width="8"/>\n'
        b += f'<ellipse cx="228" cy="326" rx="17" ry="14" fill="{SKIN}"/>\n'
        b += f'<ellipse cx="284" cy="326" rx="17" ry="14" fill="{SKIN}"/>\n'
        b += f'<ellipse cx="256" cy="316" rx="28" ry="25" fill="{SKIN}"/>\n'
        b += f'<path d="M234 334 Q240 340 246 336" fill="none" stroke="{INK}" stroke-width="7"/>\n'
        b += f'<path d="M266 336 Q272 340 278 334" fill="none" stroke="{INK}" stroke-width="7"/>\n'
        b += '<ellipse cx="246" cy="306" rx="8" ry="6" fill="#FFFFFF" opacity=".8" stroke="none"/>\n'
    else:
        b += f'<path d="M244 290 Q238 318 256 322 Q274 318 268 290" fill="none" stroke="{SKIN_D}" stroke-width="8"/>\n'
    b += f'<path d="M204 370 Q256 420 308 370 Q256 392 204 370 Z" fill="#D94F4F"/>\n'
    if highlight == 'nose':
        b += glow(256, 314, 54, rays=False, tint=False)
    if highlight == 'ears':
        b += glow(92, 270, 60, rays=False) + glow(420, 270, 60, rays=False)
    return b

# ---------- whole child ----------
def tube(points, width, colour):
    d = 'M' + ' L'.join(f'{x} {y}' for x, y in points)
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{width + 12}"/>\n'
            f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{width}"/>\n')

def child(highlight=None, pose='down', belly=False):
    b = ''
    spots = {'shoulder': (184, 196, 42), 'knee': (223, 398, 40), 'ankle': (221, 440, 34),
             'wrist': (149, 312, 34), 'elbow': (128, 256, 40), 'tummy': (256, 276, 58)}
    # legs and shoes
    b += tube([(226, 340), (223, 400), (221, 444)], 34, SKIN)
    b += tube([(286, 340), (289, 400), (291, 444)], 34, SKIN)
    if highlight == 'knee':
        b += f'<path d="M210 398 Q223 408 236 398" fill="none" stroke="{SKIN_D}" stroke-width="6"/>\n'
    b += f'<ellipse cx="212" cy="458" rx="36" ry="18" fill="{SHOE}"/>\n'
    b += f'<ellipse cx="300" cy="458" rx="36" ry="18" fill="{SHOE}"/>\n'
    # arms
    if pose == 'hips':
        b += tube([(196, 200), (128, 256), (194, 302)], 32, SKIN)
        b += tube([(316, 200), (384, 256), (318, 302)], 32, SKIN)
    else:
        b += tube([(196, 200), (162, 262), (149, 316)], 32, SKIN)
        b += tube([(316, 200), (350, 262), (363, 316)], 32, SKIN)
        b += f'<circle cx="146" cy="336" r="22" fill="{SKIN}"/>\n'
        b += f'<circle cx="366" cy="336" r="22" fill="{SKIN}"/>\n'
        if highlight == 'wrist':
            b += '<path d="M134 312 L162 318" fill="none" stroke="#7BD389" stroke-width="10"/>\n'
    # shorts, shirt
    b += f'<path d="M192 296 L320 296 L326 354 L264 354 L256 330 L248 354 L186 354 Z" fill="{SHORTS}"/>\n'
    if belly:
        b += f'<path d="M198 236 L314 236 L318 300 Q256 316 194 300 Z" fill="{SKIN}"/>\n'
        b += f'<path d="M252 278 Q256 286 260 278" fill="none" stroke="{SKIN_D}" stroke-width="6"/>\n'
        b += f'<path d="M196 178 Q256 196 316 178 L344 232 L318 244 L316 254 Q256 266 196 254 L194 244 L168 232 Z" fill="{SHIRT}"/>\n'
    else:
        b += f'<path d="M196 178 Q256 196 316 178 L344 232 L318 244 L318 302 L194 302 L194 244 L168 232 Z" fill="{SHIRT}"/>\n'
    if highlight == 'shoulder':
        b += f'<path d="M178 196 Q190 186 204 184" fill="none" stroke="#FFFFFF" stroke-width="8" opacity=".8"/>\n'
    # head
    b += f'<circle cx="256" cy="108" r="72" fill="{SKIN}"/>\n'
    b += f'<path d="M186 98 C186 52 222 34 256 34 C290 34 326 52 326 98 C306 74 280 68 262 78 C244 64 206 70 186 98 Z" fill="{HAIR}"/>\n'
    b += f'<circle cx="232" cy="108" r="9" fill="{INK}" stroke="none"/>\n<circle cx="280" cy="108" r="9" fill="{INK}" stroke="none"/>\n'
    b += f'<circle cx="214" cy="130" r="11" fill="{CHEEK}" opacity=".6" stroke="none"/>\n<circle cx="298" cy="130" r="11" fill="{CHEEK}" opacity=".6" stroke="none"/>\n'
    b += '<path d="M236 136 Q256 154 276 136" fill="none" stroke-width="6"/>\n'
    if highlight in spots:
        b += glow(*spots[highlight])
    return b

def skin():
    # an arm and hand with a feather touching it: skin feels
    b = tube([(60, 300), (330, 290)], 70, SKIN)
    b += f'<ellipse cx="370" cy="286" rx="62" ry="54" fill="{SKIN}"/>\n'
    for i, (x, y) in enumerate(((410, 240), (432, 268), (436, 300), (424, 330))):
        b += f'<ellipse cx="{x}" cy="{y}" rx="30" ry="15" fill="{SKIN}" transform="rotate({-20 + i*14} {x} {y})"/>\n'
    # feather
    b += ('<path d="M150 120 C210 120 270 160 250 240 C200 230 150 180 150 120 Z" fill="#9B5DE5"/>\n'
          '<path d="M160 130 Q220 170 248 238" fill="none" stroke="#FFFFFF" stroke-width="5"/>\n'
          '<path d="M248 238 L262 262" fill="none" stroke-width="6"/>\n')
    b += '<path d="M270 250 Q286 258 296 250" fill="none" stroke="#FFC93C" stroke-width="8"/>\n<path d="M268 272 Q290 280 302 270" fill="none" stroke="#FFC93C" stroke-width="8"/>\n'
    return b

files = {
    'nose': svg(face('nose')),
    'ears': svg(face('ears')),
    'face': svg(face()),
    'body': svg(child()),
    'tummy': svg(child('tummy', belly=True)),
    'knee': svg(child('knee')),
    'ankle': svg(child('ankle')),
    'wrist': svg(child('wrist')),
    'shoulder': svg(child('shoulder')),
    'elbow': svg(child('elbow', pose='hips')),
    'skin': svg(skin()),
}
# two children's faces side by side, both noses glowing
small = face('nose')
files['noses'] = svg(f'<g transform="translate(6 120) scale(0.5)">\n{small}</g>\n'
                     f'<g transform="translate(250 120) scale(0.5)">\n{small.replace(SKIN, "#B9764E").replace(SKIN_D, "#8F5A38")}</g>\n')
for name, xml in files.items():
    with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(xml)
print('wrote', len(files))
