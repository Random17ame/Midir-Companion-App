# Midir Companion 0.3.33 — Deferred games and larger profiles

## Current changes

- Defer four game scripts (348,050 source bytes) on independent routes; preserve dependency-aware game entry, offline caching, progress calculation and backup/restore preflight.
- Skip unchanged same-locale text translations; retain changed text and locale switching.
- Run the complete imported achievement projection in the optional local worker, including non-rotation facts and dates, preserving canonical local fallback and banked records.
- Extend disk-backed Transfer bounds to 20,000 reports and 40,042 ZIP entries; use lightweight Settings after large restores. Smaller fallback limits and individual-entry limits remain.

## Verification and limits

See [verification ledger](VERIFICATION.md) and [current feature map](CURRENT-FEATURES.md). Actual file-backed test covered 6,001 reports with originals, not a native 20,000-record restore. Injected mobile tests used mocked storage and adapted URLs. Remaining work includes fully bounded cross-record analysis, other eagerly loaded modules, archive/import-specific background work, remaining backup safeguards and comprehensive physical-device quality testing. No gameplay, award criteria or personal data schema changes.

## Source references

1. [Feature loader](../Companion%20Files/lazy-features.js), [app](../Companion%20Files/app.js).
2. [Worker](../Companion%20Files/combat-worker.js), [worker regression](../tests/combat0332_worker_test.js).
3. [Backup codec](../Companion%20Files/profile-backup.js), [count regression](../tests/backup0333_count_test.js).
4. [Mobile loading regression](../tests/lazy0333_browser_test.py), [restore regression](../tests/backup0329_restore_test.js).
