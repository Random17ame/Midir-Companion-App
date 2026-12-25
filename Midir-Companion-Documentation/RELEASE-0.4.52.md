# Arcana Companion 0.4.52

## Bri Leith Gate 2 — 50% Guided Practice

- Correct the 2x2 movement priority: when both adjacent directions are safe, choose the destination closer to the starting square, even if it does not immediately return to it. When only one direction is safe, take that direction; when both are equally close, either is valid.
- Update the persistent decision tree and movement arrows to communicate the corrected rule, including intermediate steps toward the starting square.
- Remove the instructor's special-case third dodge choreography; all decisions now use the same rule as the guided player.
- Preserve prior Rush timings, sanctuary protection and standard practice behavior.

## Validation

- Regression coverage for mirrored north/south and east/west choices, forced single directions, equal-distance choices and full instructor sequences.
