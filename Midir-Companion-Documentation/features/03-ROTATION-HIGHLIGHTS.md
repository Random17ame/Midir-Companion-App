# Rotation Highlights

**Applies to:** Arcana Companion 0.4.63a.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Recorded Peak

- Calculates observed peak damage windows over **10, 30 and 60 seconds** using encounter evidence. These are recorded peaks, not a guarantee that a rotation is repeatable.

## Cooldown-aware candidates

- Uses the current Arcana cooldown reference, recognized skill-use evidence and eligible damage-hit budgets to form candidate windows. Cooldown boundaries are scoped to encounters.
- Time Shift: exclude every 10s, 30s or 60s candidate intersecting the tracked player’s valid condition `487` interval (session-relative seconds, half-open windows). A zero-length interval excludes the candidate containing its timestamp.
- Bachram Boost: condition `428` records a single cooldown reset at onset. A window may end at or start at the reset, or run during the remaining boost; a reset strictly inside a window invalidates it. Search includes reset-aligned starts and ends even when no hit lands exactly on the boundary. The expiration is not another reset. The next activation can bypass its pre-reset cooldown once; normal cooldown and hit limits apply thereafter. Ongoing DoT/multi-hit damage retains its existing use budget unless another use is supported. No skill-use packet is required. Conditions on other players or targets, 425 (Acquire Bachram) and 984 (Bachram Speed Boost) do not trigger these rules.
- Explicit actor-attributed skill ID `58005` and the existing named Time Shift checks retain the 60-second lookback safeguard when no matching positive-duration condition interval is known. A use within its interval (or up to one second before its start for coarse condition timestamps) is covered by the interval; a window may begin exactly at expiration. Bachram Boost is passive: its name alone no longer triggers that lookback or implies a reset. Missing or invalid condition evidence is not proof of absence. No extra durations or cooldown resets are invented.
- Both modes share the critical-neutral baseline. Recorded Peak considers condition-boundary starts and retained candidates from either mode; when the legal cooldown-aware credit for a window exceeds its coarse observed grouping, retain that actual credited evidence in the peak candidate. A peak cannot be lower than an eligible cooldown-aware result within the same evaluated evidence and duration. Cooldown-aware rules remain unchanged.
- Skill observations do not automatically establish who cast a skill: identity and event-shape evidence are checked before attribution.

## Encounter and display selection

- The highlights layout remains visible during calculations, with dashes for pending results and an indeterminate progress indicator. Completed compact results can be reused on return to the route while inputs are unchanged.

- Prioritize precise, player-attributed **boss-target damage hits** across all supported gates when available. If no precise boss-only hits are available, prefer Gate 2 encounter windows; otherwise use available encounter windows with an explicit approximate-scope warning.
- Recognize named Marionette Act damage skills, including source-labeled `AI` skill names, as actual puppet skill uses when tied to the player's damage. Passive procs (Redoubled Offensive, Flare, Blast) remain excluded.
- Single Stream and Skill Tracks use the same recognized skill-use evidence. Every identified skill receives its own lane, including skills used only once. An inferred damage hit does not by itself prove a separate activation.
- Single Stream and Skill Tracks resolve icons through the existing name aliases, Arcana skill definitions, then the recorded numeric skill ID against the offline bundled registry. This includes Ranged Attack (`21001`); unknown or unavailable icons retain text abbreviations. This is presentation only and does not change attribution or scoring.
- Wireless Puppet active Act labels ending in `AI` (for example, `Act 7: Climactic Crash AI`) display under the ordinary Act name. The original exporter label and skill ID remain available in source data. This suffix does not mean a passive proc.

## Critical-hit normalization

- Each accepted boss hit of a skill uses the same pooled **non-critical per-hit** reference damage whether the recorded hit was ordinary or critical. Critical hit flags only affect visual labels.
- Precise boss-hit references use exact per-record ordinary/critical damage totals and counts, not equally weighted averages. Per skill, replay the deduplicated recording groups chronologically (unknown dates first; never substitute import time). The capacity is max(100, twice the largest currently retained group). Evict whole oldest recording groups until their combined sample count fits; recompute capacity when the largest group is removed. A later larger sample does not resurrect previously evicted groups during chronological replay. Use existing session-start and absolute hit timestamps, known target identities where available, and same-time multiplicity to deduplicate overlapping evidence. Revision-identified recording-group sums/counts, compact encounter descriptors and skill-name metadata are cached locally in IndexedDB per character and Arcana. Cache misses, unversioned sources and changed groups are rebuilt one recording identity at a time; overlapping full and burst evidence is reconciled before aggregation. Legacy approximate aggregate references and archive medians remain unchanged. The cache is derived, not authoritative or exported; restore rebuilds it from available evidence.
- For skills observed only as critical hits, estimate their non-critical reference by dividing their average critical damage by the character’s shared critical-damage multiplier, inferred from other skills with both ordinary and critical observations. Flag these references as **estimated**. If the multiplier cannot be established, the skill remains unscored rather than assigning a fabricated baseline.

## Rotation retention

- Interactive Rotation Highlights and Crafter retain at most three distinct recording candidates per character, Arcana, mode and 10/30/60-second duration. On first use, rank existing eligible recordings against the current baseline; subsequent evaluations rescore retained candidate windows and evaluate new or revised sources. Previously evaluated nonwinning windows are not reconsidered merely because reference damage changes. Store existing source/revision and encounter coordinates plus evaluated-source metadata in the profile (included in backups), not duplicate recordings. Recheck retained windows against available original structured evidence and current cooldown rules; deleted or compacted live evidence cannot be reconstructed from coordinates alone. Unversioned legacy evidence is reevaluated rather than falsely marked unchanged. The historical archive winner path remains separate. Achievement projections still evaluate their complete eligible evidence and preserve banked awards and recording dates. A future incompatible candidate-rule change must invalidate the shortlist policy version. When the recording index is lightweight, the scorer prepares shared references from cached summaries, then retrieves detailed evidence only for retained/new candidates, one recording identity at a time. Hosted workers receive one group on demand; the portable path uses the same scoring generator locally. The result retains only display fields. Failed bounded reads use the existing full-evidence recovery path; Vault and imported achievement evaluation still use complete evidence. A single large recording or a group of overlapping scopes can still require substantial RAM.

## Skill-rule interpretation

- **Cooldown floors** are the minimum accepted separation for cooldown-aware candidates, not a declaration of the skill’s actual base cooldown. A zero-second floor means no positive floor is enforced in that table; other effects, gear, links and skill-specific exceptions require separate verification.
- **Skill-shape rules** currently describe hit budgets and timed multi-hit/DoT windows for a limited set of skills. They are not complete geometric hitbox definitions. Unspecified shapes and timings remain provisional.
- Cutting Chorus training separately uses a provisional +3-second Melodic Puppeteer penalty for numbered Puppet Acts; this is **not** a verified live-game cooldown and is not a global overwrite of Rotation Highlights floors.
- [Source-extracted inventory and validation plan](../ROTATION-SKILL-RULES-INVENTORY.md).

## Interpretation

- Candidate scoring uses binary range lookup for sorted finite encounter hits, with an original-filter fallback for malformed or unsorted legacy times. Activation keys and unresolved Time Shift markers are computed once per encounter; hit allowances still reset per candidate. Encounter hit lists and activation scratch are materialized one encounter at a time; cooldown credit maps are retained only through winning results. Candidate range and cooldown rules remain unchanged; the rolling reference intentionally changes some normalized scores. Full library hydration still applies.
- Hosted browsers can offload interactive Rotation Highlights, Rotation Crafter reference scoring and the complete cold imported-achievement projection to a disposable local worker. Interactive scoring requests eligible groups; the historical projection requests detailed records sequentially to preserve archive facts, chronology and non-rotation evidence. Comparison evidence remains separately cached. The worker returns compact display results or award/date rows and banked combat facts, without returning report copies. Route, Arcana, character, evidence or relevant projection-input changes invalidate obsolete results. Valid persistent projections bypass the job. Portable launches and failed workers use canonical local evaluation. Archive rotation extraction also uses the canonical combat worker when available. Full library hydration, worker-side evidence copies, remaining archive bookkeeping and backup orchestration remain; this is not bounded-memory cross-record analysis.

- Candidate rotation scores depend on imported evidence quality and registry coverage. They are not optimized damage predictions, simulated full combat logs or verified in-game cooldown schedules.
- Archive summaries may retain historical winners and medians even after original detailed reports have been compacted. New cooldown-aware winners carry `timeShiftPolicy: 3` (Time Shift interval check and Bachram onset reset). Policy 2 is labeled “Older Bachram Boost interval rule”; policy 1 is labeled “Bachram Boost not checked (older result)”; unmarked results are labeled “Time Shift and Bachram Boost not checked (older result)”. Newer policy levels take priority before score comparison. Reattach matching original evidence to re-evaluate old results. Banked achievements are unchanged.

## Achievement eligibility

Two 21-tier DPS ladders use crit-neutral normalized score divided by the actual 10/30/60s duration. Exact boss-target hit evidence is required for DPS thresholds. Recorded Peak includes Time Shift-assisted results; Cooldown Aware obeys existing condition-487 overlap screening and condition-428 onset resets. Burst evidence may earn personal highlights for any duration no longer than its supplied window, including 60s from a 60s record; shorter windows cannot establish a 60s record. Relative improvement compares independently recorded sessions on the same live rolling baseline, not saved scores from incompatible reference damage.

## Imported independent burst evidence

Leaderboard and TS Burstboard exports use the same personal Rotation Highlights path for the tracked character and matching Arcana. 10-, 30- and 60-second candidates can be extracted only within a supplied window of sufficient length; no sequence is stitched across exports. New personal records and retained candidates are compared to display one best normalized winner per duration and mode (raw ranking need not match normalized ranking). The Vault's separate raw 10s damage observation is not the crit-neutral highlight score. Source labels identify the actual supplied duration and limited history. Matching detailed full report coverage takes precedence only with corroborating hit evidence; confirmed Time Shift evidence enriches the matching transient report view without altering stored reports. Repeated overlapping burst hits with stable recording identity are counted once in the pooled baseline. A supplied 60s window may establish a 60s highlight; 10/30s windows cannot.

Confirmed Time Shift intervals and uses are reconciled across same-recording windows when the recording ID or session ID plus start matches, never across different players or recordings. Player condition 487 intervals and explicit 58005 activation times are converted from absolute milliseconds to window-relative seconds. Apply the same half-open exclusion and exact expiration rules. Known override evidence without usable timing, or previously normalized comparisons whose condition data was discarded, permits Recorded Peak only until evidence is available. Bachram uptime without onset cannot establish a reset. Missing evidence is unknown; no artificial status or activation is created. The comparison `excluded` tag is ignored; the existing Rotation Highlights skill-name passive-proc policy is unchanged. Comparisons never grant report awards or archived medians. 30s full-report winners are included in new archive summaries; older compact archives need original evidence to calculate missing 30s records.

See [Leaderboard Burst Comparisons](21-LEADERBOARD-BURST-COMPARISONS.md).

### Evidence boundary

Leaderboard evidence is restricted to the individual exported windows, including for related achievements. Recording-wide auxiliary Song of Tuan data does not establish a music renewal or full-encounter achievement. Full-session evidence remains separate even when a recording ID and burst timestamps match. See [Achievement evidence](11-ACHIEVEMENTS-AND-RECORDS.md). Rotation evidence eligibility is unchanged.

The imported award projection now shares bounded recording-group scoring, without applying the interactive shortlist to historical unlocks. Coordination and additional awards consume detailed records sequentially.

The overview displays both scoring modes for 10, 30 and 60 seconds together. Select a score (or an unavailable result for its eligibility explanation) to open a single full-width detail with Single stream, Skill tracks and evidence lists; return via Rotation overview. Pending values remain dashes and only the selected detail is rendered.

## Responsiveness

Up to three completed route projections are retained in memory, keyed by matching evidence and route. Changed inputs invalidate them; unchanged route revisits can reuse completed results.

Historical awards and interactive rotation results share optional revision-checked recording-group summaries. The historical job hands off recently read raw evidence to a bounded worker cache; each transient cache holds at most eight records and a conservative 8 MiB estimated working set. Larger or complex records stream normally. Durable derived summaries contain no full hit stream and are not part of profile backups; at most 256 recent groups per character are retained, with a 64 Ki-character serialization limit per group. Existing global damage reference selection, cooldown rules, comparison reconciliation and historical award evaluation remain authoritative.

## Source references

1. Rotation calculations: [`analysis.js`](../../Companion%20Files/analysis.js), [`rotation-reference.js`](../../Companion%20Files/rotation-reference.js).
2. Use and actor-evidence rules: [`skill-evidence.js`](../../Companion%20Files/skill-evidence.js), [`skill-use-rules.js`](../../Companion%20Files/skill-use-rules.js).
3. Vault interface and cooldown/shape maps: [`app.js`](../../Companion%20Files/app.js) (`RH_MIN_COOLDOWNS`, `RH_EXTRA_COOLDOWNS`, `RH_SKILL_SHAPES`).
4. [Duration and independent-record regression](../../tests/burst0322c_durations_test.js).
5. [Scoring parity and range regression](../../tests/rotation0331_range_test.js).
6. [Combat worker](../../Companion%20Files/combat-worker.js), [transport](../../Companion%20Files/combat-worker-client.js), [worker parity](../../tests/combat0332_worker_test.js), [route lifecycle](../../tests/combat0332_route_test.js).
7. [Injected Chromium worker integration](../../tests/combat0332_app_browser_test.py).
8. [Rolling reference and shortlist regression](../../tests/rotation0336_recent_reference_test.js).

9. [Recorded skill icon registry](../../Companion%20Files/icon-registry.json), [offline icon resolution regression](../../tests/rotation042a_icons_test.js).
