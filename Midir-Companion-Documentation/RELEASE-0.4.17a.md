# 0.4.17a — Gate 2 Spit size calibration

## Summary

This release increases Brontanas Spit sizes in both Gate 2 simulators and updates the preparation dodge logic so the larger telegraphs remain playable.

## Changes

- Earthward Breath now uses a **5 meter** circle (50 world-unit radius).
- Earthward Exhalation now uses a **10 meter** circle (100 world-unit radius).
- The large Spit remains exactly **double** the small Spit size.
- Spit durations, crystallization durations, HP drain and targeting rules are unchanged.
- Horse DDR preparation dodge logic now searches farther and considers both wall-follow and generic step-out escape positions, preserving reliable East/West baiting with the larger circles.

## Validation

- `tests/content0414_ddr_preparation_test.js`
- `tests/content0417_ordinary_combat_test.js`
- `tests/content0414_ddr_browser_test.py`

## Notes

This is a focused Gate 2 calibration update. Storm Rush widths, DDR laser geometry, support visuals and non-Gate-2 content are unchanged.
