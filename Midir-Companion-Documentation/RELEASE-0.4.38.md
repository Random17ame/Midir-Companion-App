# Arcana Companion 0.4.38

## Training refinements

- Horse DDR laser strips now default to 35.5% of the sanctuary diameter, allowing slight overlap between thirds. Older incompatible widths migrate to the new default.
- Crom Bas Invaders Gwallgof stops near a target, telegraphs its strike, swings once in the indicated direction, then retreats to the top before resuming its normal pursuit. The provisional warning lasts 0.65 seconds.
- Default controls are more consistent across training games: WASD movement, Q for Anchor Rush where equipped, and Escape to pause. Custom skill bindings are preserved; DDR ready/push and Gate 3 jump have configurable keys.
- Bri Leith controls are grouped within each gameplay frame.
- Walk into the marked START ring to begin arena training. The pre-start survey does not advance combat or begin a weekly attempt.
- Forgotten Bastion is clearly labeled as an under-development playable preview.

## Verification

Deployment staging and automated regression tests cover offline assets, training mechanics, start zones, and control bindings. Live browser/mobile presentation and remote deployment require a separate check.
