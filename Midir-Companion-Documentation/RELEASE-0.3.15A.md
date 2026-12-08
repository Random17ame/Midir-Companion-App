# Midir Companion 0.3.15a — SG, Rune and Bandit Visual Polish

**Baseline:** 0.3.15 cumulative GitHub-ready source. Minor presentation and precision adjustments; no changes to encounter mechanics, Oath conversion rules, profile schema or EV probabilities.

## Current behavior

- SG gear and buff popups use a full-width header and centered SVG close button. Footer controls align consistently.
- Enduring Melody manual, migrated and live calculator bonuses are rounded to hundredths internally. Fields show nearest whole numbers when idle and reveal exact hundredths when focused. Unchanged values retain their precision on save. Frozen snapshots remain unchanged.
- Ogham new-group buttons use a simple plus and label; simulated reroll-load, edit and group drag handles use consistent vector icons, retaining accessible labels and existing actions.
- Seven fleeing-bandit sprites have detached neighboring image fragments removed from the left edge. Existing subject pixels, canvas dimensions and asset paths are preserved; no encounter timing or rewards change.

## Verification

- **PASS:** `tests/sg0313a_editor_browser_test.py` at 1200/390/320px: popup header and close-icon alignment, focus/blur display, unchanged hundredths, custom values, linked calculator, precision normalization, migration and persona override.
- **PASS:** `tests/ogham0312q_compact_inventory_browser_test.py` at 1200/390/320px: cohesive group and reroll controls, scrolling, grouping, grade borders and comparison.
- **PASS:** `tests/bandit0315_integration_browser_test.py` at 1200/390/320px: rendered encounter and shared wallet behavior. Visual inspection of all seven corrected escape assets.
- **PASS:** core 17/17 and interactions 9/9; all 109 offline CORE paths resolve. Retained nontransparent sprite pixels match the original files exactly.
- **Limits:** real devices, hosted cache refresh and persistence across browser restarts remain unverified. Existing gameplay sprites with subjects touching the original crop boundary are not reconstructed.

## Numbered source references

[1] `Companion Files/app.js` — SG editor and melody precision.
[2] `Companion Files/styles.css` — popup and inventory icon alignment.
[3] `Companion Files/ogham-runes.js` — inventory icons.
[4] `Companion Files/assets/bandit-hunt/*-escape.webp` — seven cleaned sprite assets.
[5] `tests/sg0313a_editor_browser_test.py` — precision and popup coverage.
[6] `tests/ogham0312q_compact_inventory_browser_test.py` — inventory coverage.
[7] `tests/bandit0315_integration_browser_test.py` — encounter integration.
[8] `service-worker.js` — updated cache namespaces.
