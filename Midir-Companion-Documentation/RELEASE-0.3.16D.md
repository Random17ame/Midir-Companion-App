# Midir Companion 0.3.16d — Ogham Asset Cleanup

This cumulative minor revision performs a cleanup pass on the bundled screenshot-based Ogham rune images.

## What changed

- Removed detached lock/UI remnants from the screenshot-derived Ogham stone assets used by the application.
- Preserved the existing local asset paths and the current 21 screenshot-matched / 5 provisional split.
- Kept the tracked inventory, equipped loadouts, comparison view and reroll simulator behavior unchanged.

## Why

The screenshot crops provided the missing game-style stone art, but some source tiles included small UI lock overlays or detached interface fragments. This pass ensures the bundled art used by the app is clean and cohesive.

## Verification

- Rechecked the Ogham art-count regression at 1200px, 390px and 320px widths.
- Rechecked the visual picker interaction flow and the combined inventory/EV browser workflow.

This update is a cumulative visual/content cleanup built on top of **0.3.16c**.
