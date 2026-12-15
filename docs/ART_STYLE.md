# Tiny Trails illustration style (for SVGs written by Claude Code)

Every picture in the app is a hand-written SVG in this style. No emoji, no pixel art, no photos, no raster images.

## Look
- **Flat, friendly, rounded.** Simple shapes, soft rounded corners, chunky proportions (big heads on animals and people, short limbs).
- **Recognisable at a glance by a 2-year-old:** the defining features exaggerated (trunk, stripes, long neck, wheels), nothing fussy.
- **Outline:** 6 px stroke in Ink `#2B2D42`, round caps and joins, on a 512 × 512 viewBox. Inner detail lines 4 px.
- **Shading:** one flat shadow tone per shape (same hue, darker) at most. No gradients except an optional soft background circle.
- **Faces:** two dot eyes with a small white highlight, small smile. Friendly, never scary (lions and crocodiles smile too).
- **No text inside illustrations** (labels are added by the app so they can be translated).
- **Real-world colours** where colour is the lesson (a banana is yellow, a frog is green). Never recolour an object in a way that would teach the wrong colour.

## Palette
| Name | Hex | Use |
| --- | --- | --- |
| Sun | #FFC93C | highlights, yellow objects |
| Sky | #5BC0EB | blue objects, water |
| Grass | #7BD389 | green objects, plants |
| Coral | #FF6B6B | red objects |
| Orange | #FF9F1C | orange objects |
| Berry | #9B5DE5 | purple objects |
| Pink | #F15BB5 | pink objects |
| Brown | #A9714B | wood, fur, bread |
| Grey | #9AA0A6 | metal, elephants, mice |
| Cream | #FFF8E7 | backgrounds, light fur |
| Ink | #2B2D42 | outlines, eyes |
| Skin tones | #F6D3B3, #E0A982, #B9764E, #8A5232, #5C3A21 | people: rotate across the set so every family sees itself |

## People and diversity
- Families, helpers and children appear in a mix of skin tones, hair types, ages and clothing, including head coverings and glasses. Avoid stereotypes in jobs (women firefighters, men nurses, etc.).
- Family words ("mummy", "daddy", "grandma") use different families across the set.

## File rules
- One SVG per item: `packages/art/art/<category>/<slug>.svg`, `viewBox="0 0 512 512"`, no width or height attributes, no embedded raster, no external references, no `<text>`.
- Categories: `animals`, `food`, `vehicles`, `home`, `body`, `people`, `nature`, `music`, `feelings`, `shapes`, `letters`, `numbers`, `scenes`, `ui`.
- Keep each file under 12 KB; reuse simple shapes; round coordinates to whole numbers.
- Each SVG has a matching entry in `packages/art/index.ts` (slug → component) and appears in the preview gallery.
- Silhouette-friendly: the outline alone should still read as the object (needed for shadow-match games, which render the same SVG in solid Ink).
- Variants: `<slug>--big.svg` is never needed (size is done in code). Feelings faces are their own set (`feelings/happy.svg` …), not edits of other images.

## Review checklist (run in the gallery before merging a batch)
1. Would a 2-year-old name it correctly?
2. Correct real-world colour?
3. Outline weight and palette consistent with the rest of the set?
4. Reads as a solid silhouette?
5. No text, no emoji, no gradients beyond the allowed background circle?
