# 0.3.32 — Background rotation scoring (2026-12-08)

- Offload interactive Rotation Highlights and Rotation Crafter reference scoring, plus the rotation portion of cold imported achievement evaluation, to a disposable hosted-browser worker. Feed eligible records individually and return compact results, preserving the pooled baseline, scoring and dates.
- Cancel obsolete jobs on navigation, profile/evidence/Arcana changes; use the original scorer on portable launches or worker failure. A valid persistent reward projection skips the background job. Correct stale 30-second-only UI text.
- Verify exact generated scorer parity, real worker-thread scoring and date projection against synthetic and real comparison evidence; verify cancellation, fallback, timeout and route lifecycle, plus the full injected mobile app using an actual Chromium Blob worker. Full library hydration, non-rotation facts, archive scoring, native hosted worker URL/PWA and physical mobile performance remain unverified or unchanged. No backup limits, gameplay, achievement definitions or profile schema changes.

See [Rotation Highlights](features/03-ROTATION-HIGHLIGHTS.md), [architecture](COMPANION-REFERENCE.md) and [verification](VERIFICATION.md).
