# 0.3.22c — Extended leaderboard compatibility (2026-12-08)

- Import actual scoringVersion 7 multiplayer and single-player top-five comparisons, independent 10/30/60-second windows, recording/session provenance, hit/use/critical data, context summaries and recording-player Song of Tuan intervals. Legacy 30-second comparisons remain supported.
- Show only one strongest normalized Rotation Highlight for each duration/mode. All records can contribute evidence; raw ranking is not normalized ranking. Never splice windows; deduplicate shared hit observations, prefer corroborated full-report coverage, and reconcile positive Time Shift evidence only within matching player/recording identity. Exact expiry and existing Bachram reset policy remain unchanged. No new full-report or party credit from partial windows.
- Vault duration and player/record selectors, actual timeline extent, source session labels, localized English/Korean/Spanish labels. Personal records count as one player. Re-import already-normalized scoringVersion 7 files if originally imported under an older version.
- Preserve existing individual achievement evidence paths for all supplied records. Song of Tuan metadata retained without inferring renewal from aggregate music uptime; exact Pall intervals and distinct original/renewed music intervals remain necessary. No new achievement definitions or Litany changes.

[Comparison guide](features/21-LEADERBOARD-BURST-COMPARISONS.md) · [Rotation guide](features/03-ROTATION-HIGHLIGHTS.md) · [Verification](VERIFICATION.md).
