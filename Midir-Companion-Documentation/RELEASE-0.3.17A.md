# Midir Companion 0.3.17a — Time Shift Evidence

**Baseline:** 0.3.17 cumulative source. Evidence-rule correction; no new game mechanics or schema changes.

## Current behavior

1. **Condition-first screening.** User-confirmed player condition 487 excludes overlapping 10- and 60-second cooldown-aware windows, regardless of recorded skill use. The selected player's own interval is used, not enemy or teammate status. Candidate and status intervals are half-open; a zero-length condition is treated as a point observation.
2. **Explicit skill fallback.** Skill 58005 is recognized without a name for actor-attributed use evidence, including earlier session observations within the existing 60-second lookback. Named Time Shift and Bachram Boost safeguards remain. Missing condition evidence does not establish absence. No additional status duration, reset behavior or skill-shape mapping is assumed.
3. **Separate observed records.** Recorded Peak scores, normalization and raw combat evidence are unchanged. Older compact cooldown-aware winners are labeled unchecked until a newly screened candidate supersedes them. No achievement credits are changed.
4. **Producer board update.** The user reports separate Leaderboard and TS Burstboard exports. Their actual new schema has not been supplied. No board-specific classification or adapter changes were guessed; comparisons remain separate from full-session highlights.

## Verification

See [VERIFICATION.md](VERIFICATION.md) for executed synthetic regressions and limitations. [Rotation Highlights guide](features/03-ROTATION-HIGHLIGHTS.md) documents current rules; [skill-rule inventory](ROTATION-SKILL-RULES-INVENTORY.md) retains the existing cooldown and shape tables.

## Numbered source references

[1] `Companion Files/app.js` — condition/skill screening and archive provenance.
[2] `Companion Files/i18n.js` — localized eligibility guidance.
[3] `service-worker.js` — offline cache IDs.
[4] `tests/rotation0317a_time_shift_test.js` — candidate regression.
[5] `tests/companion277_archive_rules_test.js` — archive priority.
[6] `tests/companion276_rules_test.js` — existing cooldown rules and test fixture correction.
