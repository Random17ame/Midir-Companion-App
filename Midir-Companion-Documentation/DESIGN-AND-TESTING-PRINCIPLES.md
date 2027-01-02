# Current design and verification principles — 0.4.94c

## Achievement date provenance and mobile storage

Never use import or version-update time as proof of an imported achievement date. Preserve recording dates separately from local discovery/evaluation timestamps. Do not guess dates for missing evidence or replay expensive raw scoring just to show a date. Test dated/undated, out-of-order and archive cases. Treat durable profile/evidence storage separately from disposable resource caches; measure startup CPU, heap, input latency and storage bytes before changing cache policy. Preserve offline and portable launch contracts.

Disposable achievement projections must never replace the earned ledger or be included in backups. Advance `ACH_PROJECTION_RULES` with each release; use exact content fingerprints rather than event counts or identities alone, verify allowed IDs, dates and checksum, and fail open to recomputation on storage/quota/evidence failures. Scoped Book rendering must refresh its model on a full Vault render or mode change and preserve visibility. Test warm and cold restart, equal-length evidence changes, missing evidence, dates and mobile interactions.

## Product and evidence contract

- Use the same dark palette and recognizable Mabinogi icons across desktop and mobile. Prefer compact on-screen controls, clear status cues, and optional expanded explanations over long default text.
- Keep training simulations separate from imported combat analysis. Treat missing actor/boss/debuff evidence as unknown, not confirmation.
- Desktop installation must preserve the portable entry point and profile; use explicit backup and restore consent, a fixed official HTTPS destination, guarded browser-local transfer, and a downloadable fallback. Native installation and update behavior require real-browser deployment checks. Hosted installation must preserve normal profile use, offer platform-specific fallbacks, avoid duplicate controls, and hide in installed display modes. iPhone/iPad backups are optional and restoration only when needed, because installed storage may differ.
- Keep saved identifiers and backup compatibility stable across releases. Preserve original imported files outside the browser for backup and legacy archive reactivation. A ZIP is a transport container, not new combat evidence; validate before committing and retain original HTML.
- New features must not silently change other games, simulators or the historical achievement ledger.
- Recording-wide auxiliary metadata must not expand a burst export’s achievement evidence beyond its actual window. Treat receiving a condition and performing the originating skill as separate actor roles. Preserve explicit renewal flags and distinct interval boundaries; observed duration is a lower bound, not proof of nominal duration. Never count an already-active marked buff at recording start as a newly observed renewal.

- Static skill and condition icons retain the canonical native-size RGBA atlas; regenerate the pre-encoded PNG pack after every atlas update. Keep 4px transparent padding on every side, preserve dimensions and alpha exactly, and extract into standalone PNGs at build time before any UI or canvas rendering. New icon migrations require exhaustive pixel/hash checks, disjoint gutters, and real browser decoding/representative view checks before retiring originals. Do not repack animation sheets, trim or rescale static icons as part of unrelated updates.

- Large-profile backups must prefer disk-backed writing where available, validate each original and structured record before live replacement, preserve the existing profile on failed staging/commit, and clearly state remaining format, RAM and browser quota bounds. Never silently drop evidence to satisfy a limit. Transfer ZIP restoration must not accumulate full structured records; preserve ordering and the active-cap policy while staging, then copy sequentially inside the replacement transaction. Keep large restored libraries away from automatic full hydration. ZIP64 is restricted to validated single-disk profile offsets; test above the 4 GiB boundary independently, preserve classic ZIP and session-bundle restrictions, and bound per-entry processing. Background entry work must have a same-code fallback, cancellation, idle cleanup and no profile/database access. Update the content-derived artwork cache identifier whenever asset paths or bytes change. Test native storage and file APIs on deployed browsers before claiming device parity.

Reference aggregation must preserve exact ordinary/critical sample totals and counts, recording provenance and existing overlap multiplicity. Do not use a best hit or unweighted average of recording means. Retain original evidence for timed candidate/achievement evaluation, and do not infer sample counts for legacy medians. Generated import and archive workers must match canonical parser/scorer source, preserve local fallback, and reject stale/conflicting operations.

## Gameplay responsiveness

Keep active input targets mounted, update only changed HUD values, and coalesce visual drag updates without delaying the model or final release. Judge timing against the authoritative monotonic game clock, not the latest visual frame. Preserve hitboxes, cadence, rewards and artwork. Verify behavior at portrait, landscape and desktop sizes; do not claim physical-device latency or FPS from synthetic work counts.

## Release versioning

- User-authorized milestone 0.4.0 supersedes 0.3.37. Subsequent new features increment the numeric patch and reset the letter (0.4.0b → 0.4.1). Minor adjustments, fixes, visual and compatibility updates increment the letter (0.4.2 → 0.4.2a).
- Each completed cumulative release updates the visible version, archive name, shell/art cache IDs, current guide/index headers, versioned release notes, numbered-source changelog and verification record. Keep historical release/test identifiers and persisted schema versions intact.

## Documentation contract

- Keep the root and application READMEs concise launch, data-safety and source-navigation entry points; do not duplicate release history there. The documentation home indexes all existing release records; the feature map links all 24 numbered guides in one uninterrupted table.
- Living guides use one H1, a single current Applies to line and scope statement, topic-based headings and a final numbered source reference section. Preserve stable links, historical schema/test names and evidence provenance. Keep developer catalog spoilers out of the public-facing README and public release summaries.
- Keep the changelog concise, newest entries first, with numbered source references; never retroactively relabel past results. Verification distinguishes new execution, inherited results, limitations and failed or untested checks. Run the [documentation regression](../tests/documentation0323b_test.py) and [current-state contract checks](../tests/documentation0323c_contract_test.js) for every release. When changing evidence scope, duration, formulas, visibility or persistence, reconcile all affected guides and source-backed counts, not just version headers.

## Acceptance checks

1. Build passes JavaScript syntax and selected browser regression tests. Confirm local launcher and GitHub Pages paths remain valid.
2. Validate report imports including HTML/JSON/NDJSON, duplicate recognition, compact archives and backup restore. For large reports, check browser memory/quota and avoid claiming all devices can import the maximum permitted file size.
3. Test source-specific attribution and per-encounter Arcana decisions against contradictory or missing observations.
4. Test game mechanics independently of presentation: Theta timing/costs, Vertrag dash locked endpoints and giant quiet boundaries, and simulator inventory identity.
5. For phone changes, check narrow viewport controls and overlays, PWA caching and touch input. Browser-emulated tests do not prove physical-phone performance.
6. When a mobile engine gains new touch handling, check that its **hub route is actually reachable** from a phone; implementation alone is not sufficient. Update **affected current-state feature guides** and architecture references with each behavioral change; record the change history separately in `CHANGELOG.md`.

7. For Rotation Highlights rules, keep **cooldown floors**, **cast/action evidence**, **per-use hit budgets**, and **skill shapes/durations** separately identified. No zero floor is evidence of an actual zero cooldown; do not adopt training cooldown approximations as verified game values.

## Source and tests

- [Tests directory](../tests/) — regression scripts and browser checks.
- [Application source](../Companion%20Files/app.js) and module-specific source files linked from the feature guides.

- Prioritize functional controls in the narrow-screen first view; move secondary explanation into contextual help or below primary tools. Resolve overflow at its source rather than globally clipping the document. Preserve meaningful local scrolling, keyboard access and touch controls.

## Achievement evidence

Do not equate recipient strength with caster identity or aggregated buff uptime with overlapping timelines. Use union for equivalent music conditions. Keep normalized DPS thresholds distinct from raw damage. Self-reported Oath values are explicitly modeled, not independently verified. Preserve earned achievements and do not invent missing historical counters.

- Unrevealed secret achievements and disabled optional-feature achievements are absent from all player-facing counts and chapter navigation. Do not invent complete preparation or damage attribution from weak evidence. Sandbox activity is not a pass/fail test.

**Standing follow-up — Litany:** Before subsequent releases, check Korean sources for a verified recovery-to-Dissonance formula; replace the explicitly hypothetical default when supported, retaining legacy calibration. See [Litany guide](features/20-HARMONIC-SAINT-LITANY-DRAFT.md).

- Keep index-only profiles separate from hydrated report evidence. Never run report maintenance, eligibility or backup serialization on an incomplete index as though it were a full record. Test deferred reads, independent and evidence-dependent route transitions, imports, activation, release and missing-record failure. Derived caches must not award credit from stale evidence; any future durable derived-results cache requires verified evidence/rules invalidation and a recomputation fallback.

For combat scorer changes, regenerate the worker core with `python tools/build-combat-worker.py`, synchronize the worker/client release handshake, and run [worker parity](../tests/combat0332_worker_test.js) and [route lifecycle](../tests/combat0332_route_test.js) alongside scoring and dated achievement regressions. The generated scorer and date helpers must exactly match the canonical application source. Never use incomplete evidence or an obsolete worker result to award achievements.

When adding deferred features, preserve their cross-feature dependencies and load every progress API before Vault evaluation or backup/restore. Keep scripts in the offline shell, share pending requests, provide a retry path, and reject stale navigation. Verify independent and progress-dependent routes at narrow widths using [the deferred-loading regression](../tests/lazy0333_browser_test.py). Keep disk-backed count increases separate from Blob/legacy limits; test late-record retrieval and rollback before changing restore bounds.

Rotation reference and retention changes require regression coverage for chronological whole-group eviction, dynamic capacity, source overlap, old winners at current reference damage, and independent historical achievement eligibility. Invalidate the shortlist policy version when its candidate validation rules become incompatible.

## Performance guardrails

Calculate on changed inputs, not page visits. Prefer persisted results and targeted DOM updates; keep valid existing results visible during refresh. Avoid full-profile writes on ordinary navigation. Preserve durable writes for critical progression, purchases, imports and restoration. Never trade correctness for a faster benchmark. Initial goals (not device-certified): immediate feedback within 50 ms, warm navigation within 100 ms, cached launch within 1 second, and 60 FPS where hardware supports it. Measure cold and warm routes separately and report storage/worker doubles versus native devices explicitly.

Preserve existing artwork, sprites, icons, their dimensions and visual placement unless an explicit artwork change is requested. Do not recompress, convert, resize, or replace artwork for performance work. Verify asset bytes and preserve the artwork cache identity across code-only releases.


Recorded-analysis performance changes must verify exact cold/warm result and historical-award parity, revision invalidation, bounded raw working-set eviction and oversized fallback. Shared derived caches must remain disposable, locally scoped and excluded from backups.


Speculative feature initialization must remain scoped to a visible intended or previously used route, share foreground requests, obey device and interaction gates, and never initiate evidence processing. A speculative provider is not proof of saved progression. Test quiet timing, request deduplication, route cancellation, low-memory/data-saving gates, failure recovery and ordinary startup.
