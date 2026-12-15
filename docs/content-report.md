# Content pipeline report (Phase 2)

Generated 2026-12-16. Run `pnpm --filter @tinytrails/content validate` and `... test` to reproduce.

## Result
- Both levels pass the zod schema and every rule check: 365 days each, 4 topics/day (age 2) and 5 (age 3), day-7 story-and-review pattern, weekly unlock days, topic ids, all 32 component ids known, every revision link points to a real topic exactly 2 or 3 days back with matching name and skill area, every image has an art mapping.
- The validator was tested against deliberately broken copies of the data (wrong topic count, bad revision link, missing topic, unknown component, unmapped image). It caught all of them. 8 of 8 tests pass.
- `art-map.json` covers all 667 image keys. All 667 are `status: "missing"` (nothing is drawn yet).

## Findings that need a decision
1. **148 of the 667 "images" are lesson titles, not things you can draw.** Examples: "Counting to 5 review", "Letters A and T", "Meet purple", "AAB patterns". They appear as quick-recall and quiz items. They are marked `kind: "concept"` in the art map. Recommendation: render them in code as typographic and shape cards (big numeral, letter, colour swatch, simple shape) rather than drawing 148 abstract SVGs. That leaves **519 illustrations** to draw, not 667.
2. **Stories:** age 2 has 76 story topics but only 49 distinct stories; age 3 has 80 topics and 52 distinct stories. About **101 story scripts** to write (3 panels at age 2, 5 at age 3), not 156.
3. **No items in the content list for many topics** (parent cards, move timers, stories, 22 age-2 `choice` topics, `trace`, `paint`, and others). Those components take their pictures from `params` or have none. Phase 7 will read each component's `params` shape; some `choice` topics may need their options derived from the quick-recall items or `examples`.
4. **434 (age 2) and 533 (age 3) quick-recall revisions have no pictures**, only a spoken or parent prompt. That works as designed, but the revision screen needs a text-and-voice-only layout.
5. **`drag_match` / `drag_build` have `groups: null`** in 27, 40 and 32 topics. The component must handle a missing group list.
6. **`voice.model`** (a model sentence for `voice_answer`) exists in the data but is not documented in BUILD_SPEC.md. The schema includes it.
7. **Spec wording:** several `howItWorks` strings say "real photos" and BUILD_SPEC allows an emoji fallback. Both conflict with the SVG-only rule. The app will show SVGs, or a labelled placeholder shape. Parent-facing text will not be changed.

## Art map categories (illustrations only)
home 100, scenes 95, animals 77, nature 56, food 45, letters 35, vehicles 30, people 28, body 26, music 10, numbers 7, shapes 6, feelings 4. The mapping is rule-based (`scripts/build_art_map.py`). Items filed under `scenes` are actions, phrases, songs and places. Review the categories in the Phase 3 gallery; edit the script and re-run if you disagree.

## Design notes
- The runtime loader does not validate. Validation runs in the script and tests, so the phone doesn't parse 4 MB of JSON with zod at startup.
- `data/` holds copies of the read-only spec; run `pnpm --filter @tinytrails/content sync` after the generator changes.
