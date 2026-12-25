# Arcana Companion 0.4.51

## Bri Leith Gate 2 — Guided 50% Practice

- Enforce the 2x2 method in the instructor demonstration and guided movement arrows: dodge exactly one adjacent square across the Rush. When both directions are safe, return to the original starting square if it is directly available; otherwise either direction is valid.
- The scripted default four-dodge example demonstrates an exact return to the starting square across all sanctuary assignments and layouts.
- Replace rapidly changing instructions with a compact, persistent decision tree. Highlight the applicable branch without changing the other instructions or interrupting the player.
- Preserve center-of-section destinations, projected directional arrows, Rush cadence, protection timing, and initial half-speed practice. Standard Practice retains randomized targeting and its existing teammate behavior.

## Validation

- Added tests for forced single-direction dodges, direct returns, no home-distance bias, perpendicular adjacent-cell moves, the mirrored starting corners, and persistent dialogue highlighting.
