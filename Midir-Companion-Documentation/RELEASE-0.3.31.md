# 0.3.31 — Rotation scoring efficiency (2026-12-08)

- Index sorted encounter hit ranges with exact half-open boundaries and stable tie order; malformed legacy times use the original filter. Reuse activation identities and unresolved Time Shift evidence across candidates. Process cooldown credit maps one encounter at a time, preserving winning result fields and the pooled baseline.
- Full scoring output and dated-score parity against 0.3.30 passed in a four-record synthetic fixture; 416 ms versus 1,451 ms in one Node run (not a mobile benchmark). Actual extended comparison exports and existing achievement and cooldown regressions passed. No scoring, archive policy, achievement, profile or backup-format changes.
- Full-library hydration and main-thread combat analysis remain; no new storage limit removed. Native device speed and memory remain unverified.

See [Rotation Highlights](features/03-ROTATION-HIGHLIGHTS.md), [architecture](COMPANION-REFERENCE.md) and [verification](VERIFICATION.md).
