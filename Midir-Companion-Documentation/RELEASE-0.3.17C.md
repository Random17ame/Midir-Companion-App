# Midir Companion 0.3.17c — Bachram Boost Reset Boundaries

## Changes

- Bachram Boost (player condition 428) resets cooldown history once at onset instead of excluding its entire active interval. A 10s or 60s cooldown-aware candidate may end at or start at onset; a reset strictly inside it invalidates the candidate. Expiration is not a reset.
- Reset-aware recognition separates activations across the boundary without replenishing ongoing multi-hit/DoT budgets. Ordinary cooldowns apply to the new activation history. The passive effect does not require an observed skill use and no longer triggers the named-activation lookback. Conditions 425 and 984 remain irrelevant.
- Time Shift (487) still excludes active overlaps, and actor-attributed 58005 retains the existing activation lookback. Recorded Peak, shared damage normalization, skill tables and raw report evidence are unchanged.
- Archive policy 3 identifies the revised model; historical policy 2 winners are labeled as using the older Bachram interval rule. Older records and banked achievement credits are retained, with newer policy prioritized. No save-schema change.

## Verification

See [verification](VERIFICATION.md) for results, including the optional local live-report check. The personal recording is not bundled. The Leaderboard/TS Burstboard format remains unchanged pending actual board exports. Browser UI, physical-device and hosted PWA checks were not performed for this correction.

## Sources

[1] `Companion Files/app.js` — candidate selection, scoring and archive policy.  
[2] `Companion Files/skill-use-rules.js` — reset-aware recognition.  
[3] `Companion Files/i18n.js` and `service-worker.js` — localized help and cache refresh.  
[4] `tests/rotation0317b_bachram_test.js`, `tests/rotation0317a_time_shift_test.js`, `tests/rotation0317b_live_report_test.js`, `tests/companion277_archive_rules_test.js` — regression coverage.
