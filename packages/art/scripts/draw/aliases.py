"""Pictures that are the same drawing reused or recoloured, or several drawings side by side."""
import re
from lib import HEAD, TAIL, ENTRIES, ROOT


def find(slug):
    for p in (ROOT / "art").glob(f"*/{slug}.svg"):
        return p
    return None


def inner(slug, swap=None):
    t = re.search(r"<g [^>]*>\n(.*)\n</g>", find(slug).read_text(encoding="utf8"), re.S).group(1)
    for a, b in (swap or {}).items():
        t = t.replace(a, b)
    return t


def part(slug, x, y, s, swap=None):
    return f'<g transform="translate({x} {y}) scale({s})" stroke-width="{round(6 / s)}">\n{inner(slug, swap)}\n</g>'


BLUE = {"#FF6B6B": "#5BC0EB", "#D94F4F": "#3A9BC9"}
J = {
    "mummy": [("mother", 0, 0, 1)], "daddy": [("father", 0, 0, 1)],
    "big_red_car": [("car", 0, 0, 1)], "red_ball": [("ball", 0, 0, 1)], "big_ball": [("ball", 0, 0, 1)],
    "small_ball": [("ball", 160, 160, 0.38)], "blue_car": [("car", 0, 0, 1, BLUE)],
    "big_dog": [("dog", 0, 0, 1)], "big_bear": [("bear", 0, 0, 1)], "little_bear": [("bear", 150, 150, 0.4)],
    "tiger": [("buddy_tiger", 0, 0, 1)], "mother_and_baby": [],
    "cat_and_kitten": [("cat", 0, 60, 0.62), ("kitten", 290, 260, 0.38)],
    "grandparents": [("grandma", 0, 100, 0.5), ("grandpa", 256, 100, 0.5)],
    "friends": [("friend", 0, 100, 0.5), ("brother", 256, 100, 0.5)],
    "family_members": [("mother", 0, 40, 0.5), ("father", 256, 40, 0.5), ("baby", 128, 280, 0.4)],
    "family_photo": [("mother", 40, 80, 0.4), ("father", 190, 80, 0.4), ("sister", 340, 80, 0.4)],
    "cow_cows": [("cows", 0, 0, 1)], "apple_apples": [("apples", 0, 0, 1)], "egg_eggs": [("eggs", 0, 0, 1)],
    "strawberries": [("strawberry", 0, 30, 0.5), ("strawberry", 256, 30, 0.5), ("strawberry", 128, 240, 0.5)],
    "glasses_of_water": [("cup", 0, 30, 0.5), ("cup", 256, 30, 0.5), ("cup", 128, 240, 0.5)],
    "yellow_sun": [("sun", 0, 0, 1)], "green_leaf": [("leaf", 0, 0, 1)], "bye_car": [("car", 0, 0, 1)],
    "my_shoe": [("shoe", 0, 0, 1)], "cup_for_drinking": [("cup", 0, 0, 1)], "spoon_for_eating": [("spoon", 0, 0, 1)],
    "bed_for_sleeping": [("bed", 0, 0, 1)], "toothbrushes": [("toothbrush", 0, 30, 0.5), ("toothbrush", 256, 30, 0.5), ("toothbrush", 128, 240, 0.5)],
    "wheel": [("ball", 0, 0, 1, {"#FF6B6B": "#2B2D42", "#FFC93C": "#9AA0A6", "#D94F4F": "#2B2D42"})],
    "baker_bakes": [("baker", 0, 0, 1)], "doctor_helps": [("doctor", 0, 0, 1)], "firefighter_sprays": [("firefighter", 0, 0, 1)],
    "planet_earth": [], "bee_tree": [("tree", 0, 0, 1), ("bee", 300, 0, 0.35)], "bird_and_nest": [("nest", 0, 100, 0.8), ("bird", 280, 0, 0.35)],
}


def main():
    n = 0
    for slug, parts in J.items():
        e = ENTRIES.get(f"img/{slug}.jpg")
        if not e or not parts or e["status"] == "drawn" or find(slug):
            continue
        if any(not find(p[0]) for p in parts):
            print("missing source for", slug)
            continue
        body = "\n".join(part(*p) for p in parts)
        out = ROOT / "art" / e["category"] / f"{slug}.svg"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(HEAD + body + TAIL, encoding="utf8")
        n += 1
    print("aliases written", n)


main()
