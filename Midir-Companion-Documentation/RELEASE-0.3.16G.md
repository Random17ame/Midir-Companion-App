# Midir Companion 0.3.16g — Complete Ogham Reference Artwork

**Baseline:** 0.3.16f cumulative GitHub-ready source. **Scope:** artwork only; no changes to gameplay, reroll rules, inventory identities, loadouts, resources or saved profile formats.

## Current behavior

1. Replace the final two provisional stones, Beithe and Ruis, with user-supplied in-game references. All 26 rune words now resolve to screenshot-derived local PNG assets by default.
2. Refresh Úr, Óir, Onn, Ailm, Dair, Fearn, Gétal and Nin using the December 8 screenshots; recrop Coll, Emancholl, Edad and Ebhadh from previously supplied references. Incorporate the final unobstructed Cert, Luis and Sail screenshots in the same 0.3.16g release.
3. Normalize the full set to transparent 80×80 canvases, with approximately 70px longest visible dimension, centered without stretching the original silhouette. No generative reconstruction was used. Locks, grade markers, labels and inventory frames are not intended to form part of the art.
4. Keep the old provisional files for compatibility with explicit local overrides, but remove them from default mappings and offline precache. Refresh both cache namespaces and precache all 26 active rune images.

## Verification

- **PASS:** `tests/ogham0316g_art_assets_test.py`: all 26 active files mapped, transparent RGBA canvases, centered visible bounds and 110 unique existing offline resource paths.
- **PASS:** `tests/ogham0312h_glyph_balance_browser_test.py`, `tests/ogham0312i_word_picker_browser_test.py`, `tests/ogham0312l_inventory_ev_browser_test.py` at 1200/390/320px.
- **PASS:** `tests/ogham0312q_compact_inventory_browser_test.py` at 1200/390px, with a separate 320px execution after the combined command timed out.
- **PASS:** JavaScript syntax for rune catalog and service worker.
- **Limitations:** Source crop quality varies. Idad retains its older crop. Cert, Luis and Sail have been refreshed from the final follow-up attachments. The final three assets were visually inspected and the asset and inventory/EV tests rerun at 1200/390/320px. Physical-device appearance, live hosted PWA refresh, unrelated feature tests and actual game asset parity were not independently verified.

## Numbered source references

[1] `Companion Files/assets/ogham/game-reference/` — 26 normalized PNGs derived from user-provided references.
[2] `Companion Files/ogham-runes.js` — active art map and stable word identifiers.
[3] `tests/ogham0316g_art_assets_test.py` — asset mapping, visible size, centering and cache coverage.
[4] `tests/ogham0312h_glyph_balance_browser_test.py`; `tests/ogham0312i_word_picker_browser_test.py`; `tests/ogham0312l_inventory_ev_browser_test.py` — gallery and interaction checks.
[5] `service-worker.js` — offline paths and cache namespaces.
