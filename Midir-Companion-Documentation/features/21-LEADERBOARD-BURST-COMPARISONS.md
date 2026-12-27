# Personal Bests — Boss Burst Comparisons

**Applies to:** Arcana Companion 0.4.63a.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

Partial-window Rotation Highlights evidence; **not** a normal combat-report import.

## Import formats

1. Standard Midir reports continue to use the existing embedded `<script id="data" type="application/json">` payload with `companion.format: "midir-companion"`, `version: 1`; full attempts, timestamps, combat-target evidence and 10s/30s/60s Rotation Highlights. Other supported JSON and NDJSON inputs retain existing import paths.
2. Independent Midir-46.b leaderboard comparison HTML uses `<script id="burst-data" type="application/json">`. The isolated parser in `Companion Files/burst-comparison.js` reads only this embedded JSON; it **never** invokes normal Companion v1 conversion for those comparisons. Up to eight rows per duration are accepted. Each row may come from a different session/encounter. Legacy exports supply 30s only. ScoringVersion 7 uses `durationSchemaVersion: 1`, root `players` (30s), `durationWindows["10"].players` and `durationWindows["60"].players`, with independent `windowSeconds`, session/timestamp and hit/use metadata. `personalComparison.schemaVersion: 1` identifies a single player with ranked records; rank is not a player identifier.
3. A comparison appears in a separate **Boss Burst Comparisons** section of the Vault (with **See Secret Sauce** enabled). It has no collectible awards, death/clear status, archive median eligibility, or full-encounter awards. The index and normalized event evidence are stored locally. Transfer ZIP retains currently stored comparison evidence; Standard JSON retains index metadata but marks the evidence omitted, requiring re-import. Comparisons restore independently of combat reports.

**Current producer formats:** Both Leaderboard and TS Burstboard use the same importer. Two genuine TS Burstboard exports confirm `timeShiftSchemaVersion: 1`, player `timeShift.conditionIntervals` (absolute ms pairs), `usesAtMs` and classification metadata. Classification is not inferred from filenames, and is not an independent leaderboard category inside Companion. Both new ordinary multiplayer and personal exports have been inspected. Each has 15 independent windows; the personal example has six recordings. Missing evidence remains unknown.

## Observation rules

- Each supplied window is an independent leaderboard selection. Total boss damage, timestamp, rank, Arcana and source session are displayed when present. The original window per-skill hit damage and observed-use count are now available in a compact expandable table, and 10s skill damage has its own table. Per-skill exporter summaries are not added to hit damage a second time.
- For each player, sorted positive `kind: "hit"` events with millisecond-relative timestamps are scanned for the greatest sum over a **rolling half-open 10,000ms interval**. The displayed result is **Best 10s within exported window**, not the player's best possible 10 seconds across sessions. The result includes each skill's observed damage, hit count and critical evidence.
- `kind: "use"` observations appear separately from damage hits. A recorded use marker is not a guaranteed completed skill cast or necessarily a boss-directed cast. No absent casts, status effects, boss HP, deaths, or encounters are inferred.
- Pet damage (`skillId: 9999`) can retain optional pet names. When a pet name exists, skill damage is broken down separately for each named pet. Missing pet names stay under the generic ID.
- A comparison supplies 10/30/60s within each independent window, never beyond its duration. It supplies Recorded Peak and cooldown-aware candidates using the existing engine and player/Arcana scope. For cooldown-aware scoring, reject overlap with known Time Shift intervals, allow exact expiration, and apply the ordinary cooldown/hit-budget rules and Bachram onset boundary rule. If an override is known but its timing is unresolved, withhold cooldown-aware credit. No new cooldown or shape rules are invented.
- A 30-second record selected for highest total 30s damage can omit the player's true peak 10 seconds outside that 30s segment. Always phrase the result as a partial-window observation.

## Historical legacy sample and evidence boundary

The historical Midir-46.b **Alchemic Sharpshooter** leaderboard comparison sample established that its `script#burst-data` import format is confirmed against the adapter. The real schema includes `arcanaName`, `windowSeconds: 30`, and up to eight `players`; each player has `rank`, `name`, `arcanaName`, `sessionName`, `sessionId`, `sessionStartMs`, `startMs`, `damage`, numerical `hits`, `skills[]` with **`id`/`name`**/`damage`/`hits`/`observedUses`/`largest`, and `events[]` with `kind: "hit"|"use"`, relative millisecond **`t`**, `skillId`, hit damage/critical evidence and optional `petName`. The exporter does **not** copy skill names to individual hit/use rows, so the adapter now enriches the display via `skills[].id/name` without inventing additional events. The skill summaries are NEVER added into hit damage a second time.

The five-player sample contains **244 individual boss-hit events and 25 observed-use markers**. Every player's 30s exported total reconciles to the exact hit sum (floating-point rounding within .001), as does the independent skill summary. The rolling 10s results are validated with an independent brute-force scan over eligible starts; they remain best *within the provided 30s*, not actual all-time best 10s. The full HTML stays outside the published release and is used only for local test input. [8] User-supplied `midir-burst-alchemic-sharpshooter-comparison.html`; [9] `tests/burst0312c_real_schema_test.js`; [10] `tests/burst0312c_real_browser_test.py`; [2] `Companion Files/burst-comparison.js`.

The adapter retains aliases for handoff-described alternate 46.b fields and rejects missing individual evidence. Additional Arcana exports, app installations and physical phones still need separate device/variant tests.

## Rotation Highlights and persistence

- Do not apply exporter `excluded` flags: they are comparison-specific preferences for passive damage, not invalid evidence. The raw comparison sum may exceed the exporter comparison total. Existing personal Rotation Highlights skill-name filtering and pet handling are unchanged.
- Normalized comparison evidence stays in the separate local IndexedDB store. On advanced evidence-route hydration and advanced Transfer restore it is hydrated into a transient rotation cache (also used by bounded rotation reads). Ordinary mode and independent index-only routes do not hydrate it; the advanced Settings memory release or disabling advanced tools clears the transient cache. Re-import older normalized exports (which discarded Time Shift intervals) to enable cooldown-aware scoring; no schema migration or fake complete report. Removing a comparison removes its contribution. Standard backup omits detailed comparison evidence, while Transfer retains it.
- Match the tracked character and per-window Arcana; use aggregate exported boss scope without fabricating recipient IDs or splitting damage by boss. Stable matching full report coverage takes priority and duplicate overlapping burst hit observations do not inflate the reference baseline. Without recording identity exact cross-source deduplication cannot be guaranteed. No cross-window stitching, complete-report award or archive median credit. All eligible personal records can contribute to the rolling reference; the interactive shortlist retains up to three distinct recordings per mode/duration, and displays the best normalized result. New or revised sources can challenge the shortlist.

## Mobile reader

Full-screen *ordinary* imported HTML reports use the existing sandboxed report viewer. The viewing-only helper resizes its chart on `resize`, `orientationchange`, `visualViewport.resize`, and `ResizeObserver` layout changes. On devices with OS auto-rotate enabled, the viewport follows portrait/landscape transitions without reloading the report, resetting zoom, or replacing its embedded events. Narrow landscape compresses the header; iOS safe-area padding and dynamic viewport height protect controls. `manifest.webmanifest` declares `orientation: "any"` so installed PWAs are not intentionally locked to portrait. A web app cannot override the user's system rotation lock on iOS, and rotation may be limited by individual browser or PWA modes; physical iOS and Android tests remain required.

## Prior verification and current limits

- `tests/import0312b_sunday_test.js` parses user-supplied **test export sunday 4.html**: six players, seven attempts (three observed clears), 20,020 hits, 1,774 uses, 99,603 observations; no HTML included in the distributed release.
- Real 47 MB report loads independently in headless Chromium with all six player panels, eight encounter selector entries, chart and no page JavaScript exceptions. Direct `file://` navigation is blocked by this test environment; `page.set_content()` was used.
- `tests/burst0312b_parser_test.js` covers independent schema, window boundaries, 10s skill sums, marker separation, no double counting, and pet-name grouping.
- `tests/mobile0312b_burst_orientation_test.py` tests mobile portrait → landscape → portrait, 150% chart zoom retention, in-report scatter navigation, reader close, and separate leaderboard imports and player switching.
- The genuine comparison was tested in browser-sized desktop and phone viewports (1200×800 and 390×844). The `skills[].id/name` mapping and 30s/10s hit arithmetic also pass a standalone Node test; raw source export is not bundled.
- Existing regression suites continue to protect Arcana attribution, Gate 2 fallback, boss-only scoring, critical-normalized references, Music/Sacred Guardian/Harmonic Saint calculators, storage, localization, and other functionality.
- Other Arcana-specific 46.b comparisons, a full-app 47MB mobile iframe stress test (local timeout), physical-device auto-rotation, hosted PWA offline refresh, and full original Midir 46.b TypeScript/test fixtures were **not supplied/verified**.

## Achievement evidence

Preserve explicitly covered numeric recipient music measurements and Time Shift intervals. Re-import an older comparison to recover music metadata where necessary. Any supplied window can qualify for bounded personal highlight DPS and confirmed recipient music strength or Time Shift damage, but cannot prove precise Pall overlap from aggregate condition uptime or qualify for ordinary complete-report awards.

## Mastery records and evidence

Timed Time Shift intervals plus single-target boss hits may establish a lower bound for a single-activation raw damage achievement. Aggregate Pall uptime is not timed overlap evidence; independently aligned players cannot establish a shared party window.

The scoringVersion 7 payload also supplies `songOfTuan` with `conditionId:1124`, `scope:"recording-player"`, Unix seconds, recording/player identifiers and full saved intervals. Preserve this separately from relative hit times. It does not supply distinct original/renewed music intervals. Recording-wide auxiliary intervals must never establish achievements outside the exported burst window. Tuan renewal awards require full-session recipient evidence; neither Song of Tuan alone nor aggregate context summaries qualify. No exporter change is required. [Release](../RELEASE-0.3.22C.md).

## Current duration and record selection

Use the duration selector to switch among available 10/30/60s records; choose a player for a multiplayer export or a ranked record for a personal export. The timeline uses the actual selected duration. The full-window skill table and bounded rolling 10s table are distinct. The supplied five-player and personal top-five examples each contain 15 windows; these are examples, not a limit of five imposed by the adapter (eight rows per duration are accepted). One personal comparison is one player, even when records originate from different sessions. Re-import previously normalized scoringVersion 7 comparisons if duration or context evidence was lost. See [duration regression](../../tests/burst0322c_durations_test.js) and [release](../RELEASE-0.3.22C.md).

Shared recording-group reference signatures include the comparison content digest for groups with overlapping comparison evidence; changed evidence or source order invalidates the corresponding summary. Cache absence never substitutes estimated damage for exact evidence.

## Source references

1. User-supplied **Midir-46.b → Companion Development Handoff** (new comparison export contract, boss-only 30s selection, isolated records, evidence limitations, 10s/60s proposal).
2. [`Companion Files/burst-comparison.js`](../../Companion%20Files/burst-comparison.js) — separate `burst-data` parser and rolling 10s hit selection.
3. [`Companion Files/app.js`](../../Companion%20Files/app.js) — `parseReport` and `cleanExport` original v1 contract; additional comparison storage/UI and mobile viewer reflow.
4. [`Companion Files/styles.css`](../../Companion%20Files/styles.css) — report-reader responsive sizing and comparison evidence timeline.
5. [`manifest.webmanifest`](../../manifest.webmanifest), [`service-worker.js`](../../service-worker.js), [`Midir Companion.html`](../../Midir%20Companion.html), [`Companion Files/i18n.js`](../../Companion%20Files/i18n.js) — orientation-independent standalone setting, offline files, script loading and EN/KO/ES labels.
6. [`tests/burst0312b_parser_test.js`](../../tests/burst0312b_parser_test.js), [`tests/mobile0312b_burst_orientation_test.py`](../../tests/mobile0312b_burst_orientation_test.py), [`tests/import0312b_sunday_test.js`](../../tests/import0312b_sunday_test.js) — new regression coverage.
7. [`Midir-Companion-Documentation/features/01-VAULT-AND-IMPORTS.md`](01-VAULT-AND-IMPORTS.md), [`03-ROTATION-HIGHLIGHTS.md`](03-ROTATION-HIGHLIGHTS.md), [`18-MOBILE-FEATURES.md`](18-MOBILE-FEATURES.md) — original contracts and use limitations.
8. User-supplied Midir-46.b Alchemic Sharpshooter leaderboard comparison HTML — real schema, names and exact hit/use evidence.
9. [`tests/burst0312c_real_schema_test.js`](../../tests/burst0312c_real_schema_test.js) — real-schema numeric and name reconciliation against supplied comparison.
10. [`tests/burst0312c_real_browser_test.py`](../../tests/burst0312c_real_browser_test.py) — actual comparison import/render with 5 players and English/Korean/Spanish locale switching.
