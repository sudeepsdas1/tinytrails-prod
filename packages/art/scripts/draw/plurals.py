"""Plural pictures (cars, balloons, ...) are three small copies of the singular picture."""
import re
from lib import HEAD, TAIL, ENTRIES, ROOT

PLURALS = {
    "cars": "car", "boats": "boat", "buses": "bus", "planes": "plane", "rockets": "rocket", "drums": "drum",
    "bells": "bell", "plates": "plate", "cups": "cup", "balloons": "balloon", "clouds": "cloud",
    "apples": "apple", "bananas": "banana", "carrots": "carrot", "books": "book", "flowers": "flower",
    "leaves": "leaf", "shells": "shell", "seeds": "seed", "owls": "owl", "lions": "lion", "ducks": "duck",
    "monkeys": "monkey", "cows": "cow", "penguins": "penguin", "eggs": "egg", "socks": "sock",
    "umbrellas": "umbrella", "toothbrushes": "toothbrush", "balls": "ball", "lanterns": "lantern",
    "gifts": "gift", "birds": "bird", "rabbits": "rabbit", "puppies": "puppy", "bees": "bee",
    "boxes": "box", "blocks": "block", "crayons": "crayon", "teddies": "teddy", "hats": "hat",
    "buttons": "buttons", "corn_cobs": "carrot", "doctors_bags": "box", "birthday_cake": "cake",
    "yellow_sun": "sun", "raindrops": "rain", "wheels": "ball", "shoes": "shoe", "grapes": "grapes",
    "stars": "star", "noses": "nose", "chairs": "box", "loaves": "bread", "bananas": "banana",
    "teddies": "teddy", "dog_and_puppy": "dog", "bee_and_hive": "bee", "fish_and_pond": "fish",
    "train_carriages": "train", "fire_engines": "fire_engine", "tree": "tree", "snow": "snow",
}
POS = [(0, 30), (256, 30), (128, 240)]


def find(slug):
    for p in (ROOT / "art").glob(f"*/{slug}.svg"):
        return p
    return None


def main():
    n = 0
    for plural, single in PLURALS.items():
        e = ENTRIES.get(f"img/{plural}.jpg")
        src = find(single)
        if not e or e["status"] == "drawn" or not src or plural == single:
            continue
        if find(plural):
            continue
        inner = re.search(r"<g [^>]*>\n(.*)\n</g>", src.read_text(encoding="utf8"), re.S).group(1)
        body = "\n".join(f'<g transform="translate({x} {y}) scale(0.5)" stroke-width="12">\n{inner}\n</g>' for x, y in POS)
        out = ROOT / "art" / e["category"] / f"{plural}.svg"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(HEAD + body + TAIL, encoding="utf8")
        n += 1
    print("plurals written", n)


main()
