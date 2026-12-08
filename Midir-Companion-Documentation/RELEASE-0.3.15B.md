# Midir Companion 0.3.15b — Ogham Navigation Label

**Baseline:** 0.3.15a cumulative source. **Scope:** navigation presentation only.

## Changes

- Remove the standalone Ogham glyph before the localized Ogham Rune Inventory title under Available pages. Keep the existing shortcut subtitle and destination.
- Retain all Rune inventory controls and mechanics unchanged.
- Refresh current documentation, version labels and offline cache identifiers.

## Verification

- `tests/mobile0314a_presentation_test.py` — PASS: 119 route/state checks at 320/390/1200px, including exact title assertions across the ten Arcana hubs and selected Korean/Spanish views. No page overflow or JavaScript errors.
- Physical devices and hosted PWA refresh remain unverified.

## Numbered source references

[1] `Companion Files/app.js` — shared Arcana shortcut template.

[2] `tests/mobile0314a_presentation_test.py` — responsive navigation assertions.

[3] `service-worker.js` — release cache namespaces.
