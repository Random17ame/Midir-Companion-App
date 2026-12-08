# Midir Companion 0.3.18 Draft — Imported burst highlights

**Date:** 2026-12-08. Cumulative GitHub-ready source, based on 0.3.17c.

## New functionality

- Personal Rotation Highlights now exposes 10-, 30- and 60-second Recorded Peak and cooldown-aware panels. Full reports support all three lengths; Leaderboard and TS Burstboard comparison exports can contribute 10/30-second candidates for the tracked player and Arcana, never 60s. No synthetic full encounter or stitching across windows.
- The comparison adapter preserves explicit Time Shift status intervals and activation timestamps, translating absolute milliseconds to window-relative evidence. Existing half-open overlap logic permits a candidate starting exactly at expiry; explicit Time Shift activation uses the 60-second lookback only when a matching positive-duration status interval is unavailable. Unresolved known override timing prevents cooldown-aware credit. Bachram Boost remains a one-time reset at onset, not a duration-wide override. Missing condition evidence is unknown.
- Exporter `excluded` tags remain ignored. Existing personal skill-name passive-proc filtering, crit-neutral references, skill budgets and evidence rules are unchanged. Both formats follow the same path. Comparison contributions are labeled as limited 30-second history; 60s full-report sequences may be rescored by the shared reference pool but cannot be sourced from a comparison.
- Stored normalized comparison evidence is cached in memory for analysis and rehydrated at startup or Transfer restore. Older normalized files lacking the condition fields need original re-import for cooldown-aware scoring. Identifiable duplicate coverage is suppressed and overlapping burst hit reference observations deduplicated. Corroborated Time Shift intervals also screen matching full-report live candidates without modifying the stored report. No new achievement or archive median credit; full report archive summaries now include 30s winners. Standard backup still omits comparison details; Transfer retains them.

## Verification

- Synthetic source tests: 10/30/60 boundaries, exact Time Shift expiration with activation evidence, duplicate and overlapping windows, character/Arcana scope, unresolved timing, ignored export tags, and archive isolation.
- Two supplied private TS Burstboard exports: all ten players have Recorded Peak 10s/30s; seven have eligible cooldown-aware 10s; none has eligible cooldown-aware 30s or any 60s. The raw export files are not distributed. Ordinary new Leaderboard has not been supplied; the shared parser is supported, with legacy/synthetic non-Time-Shift tests.
- Chromium browser rendering at 1200, 390 and 320px: file import, mocked storage rehydration, actual route, all six panels, EN/KO/ES labels, page-width check and removal. Direct local HTTP navigation was blocked by the test environment, so actual IndexedDB reload and hosted service-worker upgrade were not independently verified in the browser. Physical-device testing remains outstanding.
- Prior targeted Time Shift, Bachram, archive, Arcana, crit-normalization, Wireless Puppet, comparison parser and localization regression suites rerun. See [verification ledger](VERIFICATION.md).

## Source references

1. [app.js](../Companion%20Files/app.js) — shared scoring, eligibility, 30s panels, archive and cache lifecycle.
2. [burst-comparison.js](../Companion%20Files/burst-comparison.js) — normalized evidence and bounded rotation sources.
3. [i18n.js](../Companion%20Files/i18n.js) — EN/KO/ES labels.
4. [service-worker.js](../service-worker.js) — refreshed shell and art namespaces.
5. [rotation0318_burst_test.js](../tests/rotation0318_burst_test.js) — synthetic and optional real exports.
6. [rotation0318_burst_browser_test.py](../tests/rotation0318_burst_browser_test.py) — browser UI and mock-storage hydration.
