"""Builds art-map.json: every img/<slug>.jpg in the curriculum -> art/<category>/<slug>.svg.

Categories come from docs/ART_STYLE.md. Items that are lesson titles rather than drawable things
(for example "Counting to 5 review") are flagged kind="concept" so Phase 3 can decide how to show them.
Run: python scripts/build_art_map.py   (from packages/content)
"""
import collections
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

def words(s):
    return set(s.split())

ANIMALS = words("""ant bat bear bee bird camel cat chick cow crab dog duck duckling elephant fish frog giraffe goat
hedgehog hen horse kitten lion monkey mouse octopus owl penguin pig polar_bear puppy rabbit seal sheep starfish tiger
turtle whale zebra calf tadpole insect""")
FOOD = words("""apple banana blueberries bread breakfast cake carrot chocolate corn grapes ice_cream mango milk noodles pasta
peas plum potato pumpkin rice soup strawberry tomato tortilla aubergine wheat fruit vegetables jam orange egg eggs
loaves candles_food""")
VEHICLES = words("""ambulance bicycle boat bus car fire_engine helicopter plane police_car rocket scooter ship train truck tyre
wheel train_carriages""")
HOME = words("""house mat buttons bath bathroom bed bedroom block book ball brush chair clock cup door doorbell doll kitchen mirror phone plate
soap spoon towel toothbrush umbrella shoe sock shirt coat hat boots scarf pyjamas raincoat sunglasses sun_hat
water_bottle watering_can school_bag crayon gift kite lantern basket box balloon rolling_pin stethoscope hose letter_bag
family_photo teddy kennel hive burrow den candles tap_water glasses_of_water toothpaste doctors_bags cup_hat""")
BODY = words("""ankle arm ears elbow eyes feet fingers hair hands knee lungs mouth nose shoulder skin teeth toes tongue tummy
wrist heart""")
PEOPLE = words("""baby baker brother cousin daddy doctor farmer father firefighter friend grandma grandpa grandparents me mother
mummy nurse police_officer postal_worker sister teacher astronaut family_members""")
NATURE = words("""nest shell shells log air autumn blue_sky cloud cloudy flower garden grass green_grass ice lotus leaf leaves moon puddle rain
rainbow raindrops rainy rainy_season root rose seed snow snowflakes soil spring star stem summer sun sunflower sunny
tree tulip water wind windy winter planet_earth planets sky petals rainbow_colours""")
MUSIC = words("""bell bells drum guitar piano shaker whistle music""")
FEELINGS = words("""angry happy sad scared""")
SHAPES = words("""circle square rectangle oval diamond""")
NUMBERS = words("""one two three 2 3""")
DRAWABLE_REVIEW = SHAPES | NUMBERS | words("big")  # REVIEW-area items that are real single things

def singular(slug):
    cands = []
    if slug.endswith("ies"):
        cands.append(slug[:-3] + "y")
    if slug.endswith("es"):
        cands.append(slug[:-2])
    if slug.endswith("s"):
        cands.append(slug[:-1])
    return cands

def lookup(token):
    for cat, group in [("animals", ANIMALS), ("food", FOOD), ("vehicles", VEHICLES), ("home", HOME),
                       ("body", BODY), ("people", PEOPLE), ("nature", NATURE), ("music", MUSIC),
                       ("feelings", FEELINGS), ("shapes", SHAPES), ("numbers", NUMBERS)]:
        if token in group:
            return cat
    return None

def categorize(slug, label):
    # letters and phonics: "a_for_apple", "c_a_t", "f", "/f/"
    if re.match(r"^[a-z]_for_", slug) or re.fullmatch(r"[a-z]", slug) or slug in ("letters", "ap_ple"):
        return "letters"
    parts = slug.split("_")
    if len(parts) >= 2 and all(len(p) <= 2 for p in parts) and not any(p.isdigit() for p in parts):
        return "letters"
    if re.fullmatch(r"[a-z]+_[a-z]", slug) or re.fullmatch(r"[a-z]{1,3}_[a-z]{1,2}", slug):
        if len(parts[0]) <= 2:
            return "letters"
    c = lookup(slug)
    if c:
        return c
    for s in singular(slug):
        c = lookup(s)
        if c:
            return c
    # compounds: try the last token, then the first
    for tok in (parts[-1], parts[0]):
        c = lookup(tok) or next((lookup(s) for s in singular(tok) if lookup(s)), None)
        if c:
            return c
    return "scenes"

def concept_category(slug):
    if re.search(r"letter|sound|rhym|phon|capital|alphabet|pages|word|spelling|blending|^[a-z]$", slug):
        return "letters"
    if re.search(r"number|count|dots|saying|seeing|finger|more|less|fewer|one_|two|three|many|first|second|third|give_me|glance|group", slug):
        return "numbers"
    if re.search(r"shape|circle|square|triangle|oval|diamond|rectangle|cone|round|symmetry|pattern", slug):
        return "shapes"
    return "scenes"

def main():
    items = {}
    for f in ("age2_level1.json", "age3_level2.json"):
        d = json.load(open(DATA / f, encoding="utf-8"))
        for day in d["days"]:
            for t in day["topics"]:
                for it in t["content"] + t["revisionFirst"].get("items", []):
                    e = items.setdefault(it["image"], {"label": it["label"], "areas": collections.Counter(), "uses": 0})
                    e["areas"][t["skillAreaId"]] += 1
                    e["uses"] += 1
    out = {}
    for key in sorted(items):
        slug = key[len("img/"):-len(".jpg")]
        e = items[key]
        dominant = e["areas"].most_common(1)[0][0]
        is_concept = dominant == "REVIEW" and slug not in DRAWABLE_REVIEW
        cat = concept_category(slug) if is_concept else categorize(slug, e["label"])
        out[key] = {
            "svg": f"art/{cat}/{slug}.svg",
            "category": cat,
            "kind": "concept" if is_concept else "illustration",
            "label": e["label"],
            "status": "drawn" if (ROOT.parent / "art" / "art" / cat / f"{slug}.svg").exists() else "missing",
            "uses": e["uses"],
        }
    (ROOT / "art-map.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    kinds = collections.Counter(v["kind"] for v in out.values())
    cats = collections.Counter((v["kind"], v["category"]) for v in out.values())
    print(len(out), dict(kinds))
    for k, v in sorted(cats.items()):
        print(" ", k, v)
    print("illustration items filed under 'scenes':")
    print(", ".join(k[4:-4] for k, v in out.items() if v["kind"] == "illustration" and v["category"] == "scenes"))

main()
