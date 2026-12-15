# Arcana Companion 0.4.13a — Measured Litany equipment comparisons

- Default Dissonance calculation to measured gear comparison: save the live Defense and Protection tooltip for the configured gear, then compare flat Healing, Party Healing and Healing Enhancement changes. The local Nightbringer fit uses +0.01556594 Defense per Healing point, +0.01348023 per Party Healing point and +0.66 for activating Healing Enhancement; Protection changes are one fifth. This reproduces all eight geared Protection measurements to displayed precision and Defense within 0.01. No universal recovery formula is claimed. Changing the weapon, potency, buffs or base-recovery inputs requires recalibration. The earlier community estimate is retained as an explicitly unverified option; direct tooltip mode and existing gear data are retained.
- Separate weapon-upgrade recovery percentage and Erg Magic Recovery controls. The observed A41 +9 is prefilled and provisionally treated as flat recovery for both skills; other Erg recovery values are editable. Base weapon, special-upgrade potency and Spirit bonuses retain their independent inputs. Percentage stacking in the legacy recovery display remains provisional.
- Default Midir Uppercut to 5 (28 flat reduction); replace the old default of 30 during profile hydration while preserving other custom values. Remove the reproduced reference chart. Current debuffs and stack count generate the effective gain and next breakpoint, including gain from crossing it. Protection lookup and upward rounding remain workbook-derived assumptions.

[1] `Companion Files/hs-litany-lab.js`, `styles.css`; `tests/hs_litany_0413_breakpoints_test.js`, `tests/hs_litany_0413_browser_test.py`.

See [verification](VERIFICATION.md) for scope and limits.
