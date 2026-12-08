# Midir Companion 0.3.17b — Bachram Boost Evidence

## Changes

- Screen the tracked player's condition 428 (Bachram Boost) alongside 487 (Time Shift) for cooldown-aware 10s and 60s candidates. Exclude overlapping windows, including intervals with no skill activation packet. Conditions 425 and 984 do not trigger this rule.
- Recorded Peak, skill-shape and cooldown rules, existing explicit-activation lookback, achievements and raw report evidence remain unchanged. No new exporter schema is required.
- Archive policy 2 marks both checks; policy 1 remains Time Shift-only and missing policy remains unchecked. Prefer the newer screening level without revoking banked credits.

## Verification

A supplied live Midir 49.b Bri Leith report contained 12 player-recipient Bachram Boost intervals (three per player), and six Time Shift intervals. The original parser retained them. All eight selected cooldown-aware windows avoided both effects; peak scores and selected repeatable scores were unchanged compared with the same data with condition 428 removed. Synthetic tests also show a lower clean candidate replacing a boosted peak and no candidate when the whole encounter overlaps. Personal HTML is not included in this repository. See [verification](VERIFICATION.md) for tests and limitations.

No board classification changes were made pending actual samples. Physical-device, browser UI and hosted PWA verification were not performed for this patch.

## Sources

[1] `Companion Files/app.js` — candidate and archive policy.  
[2] `Companion Files/icon-registry.json` — condition labels.  
[3] `tests/rotation0317b_bachram_test.js` — synthetic regression.  
[4] `tests/rotation0317b_live_report_test.js` — optional local report check.  
[5] `tests/companion277_archive_rules_test.js` — archive policy.  
[6] `Companion Files/i18n.js` and `service-worker.js` — localized notices and cache refresh.
