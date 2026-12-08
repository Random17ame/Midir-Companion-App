# Rotation Highlights

**Applies to:** Midir Companion 0.3.23c.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Recorded Peak

- Calculates observed peak damage windows over **10, 30 and 60 seconds** using encounter evidence. These are recorded peaks, not a guarantee that a rotation is repeatable.

## Cooldown-aware candidates

- Uses the current Arcana cooldown reference, recognized skill-use evidence and eligible damage-hit budgets to form candidate windows. Cooldown boundaries are scoped to encounters.
- Time Shift: exclude every 10s, 30s or 60s candidate intersecting the tracked player’s valid condition `487` interval (session-relative seconds, half-open windows). A zero-length interval excludes the candidate containing its timestamp.
- Bachram Boost: condition `428` records a single cooldown reset at onset. A window may end at or start at the reset, or run during the remaining boost; a reset strictly inside a window invalidates it. Search includes reset-aligned starts and ends even when no hit lands exactly on the boundary. The expiration is not another reset. The next activation can bypass its pre-reset cooldown once; normal cooldown and hit limits apply thereafter. Ongoing DoT/multi-hit damage retains its existing use budget unless another use is supported. No skill-use packet is required. Conditions on other players or targets, 425 (Acquire Bachram) and 984 (Bachram Speed Boost) do not trigger these rules.
- Explicit actor-attributed skill ID `58005` and the existing named Time Shift checks retain the 60-second lookback safeguard when no matching positive-duration condition interval is known. A use within its interval (or up to one second before its start for coarse condition timestamps) is covered by the interval; a window may begin exactly at expiration. Bachram Boost is passive: its name alone no longer triggers that lookback or implies a reset. Missing or invalid condition evidence is not proof of absence. No extra durations or cooldown resets are invented.
- Recorded Peak is unaffected, including the shared non-critical damage baseline. Condition boundaries are included as additional cooldown-aware candidate starts.
- Skill observations do not automatically establish who cast a skill: identity and event-shape evidence are checked before attribution.

## Encounter and display selection

- Prioritize precise, player-attributed **boss-target damage hits** across all supported gates when available. If no precise boss-only hits are available, prefer Gate 2 encounter windows; otherwise use available encounter windows with an explicit approximate-scope warning.
- Recognize named Marionette Act damage skills, including source-labeled `AI` skill names, as actual puppet skill uses when tied to the player's damage. Passive procs (Redoubled Offensive, Flare, Blast) remain excluded.
- Single Stream and Skill Tracks use the same recognized skill-use evidence. Every identified skill receives its own lane, including skills used only once. An inferred damage hit does not by itself prove a separate activation.
- Wireless Puppet active Act labels ending in `AI` (for example, `Act 7: Climactic Crash AI`) display under the ordinary Act name. The original exporter label and skill ID remain available in source data. This suffix does not mean a passive proc.

## Critical-hit normalization

- Each accepted boss hit of a skill uses the same pooled **non-critical per-hit** reference damage whether the recorded hit was ordinary or critical. Critical hit flags only affect visual labels.
- For skills observed only as critical hits, estimate their non-critical reference by dividing their average critical damage by the character’s shared critical-damage multiplier, inferred from other skills with both ordinary and critical observations. Flag these references as **estimated**. If the multiplier cannot be established, the skill remains unscored rather than assigning a fabricated baseline.

## Skill-rule interpretation

- **Cooldown floors** are the minimum accepted separation for cooldown-aware candidates, not a declaration of the skill’s actual base cooldown. A zero-second floor means no positive floor is enforced in that table; other effects, gear, links and skill-specific exceptions require separate verification.
- **Skill-shape rules** currently describe hit budgets and timed multi-hit/DoT windows for a limited set of skills. They are not complete geometric hitbox definitions. Unspecified shapes and timings remain provisional.
- Cutting Chorus training separately uses a provisional +3-second Melodic Puppeteer penalty for numbered Puppet Acts; this is **not** a verified live-game cooldown and is not a global overwrite of Rotation Highlights floors.
- [Source-extracted inventory and validation plan](../ROTATION-SKILL-RULES-INVENTORY.md).

## Interpretation

- Candidate rotation scores depend on imported evidence quality and registry coverage. They are not optimized damage predictions, simulated full combat logs or verified in-game cooldown schedules.
- Archive summaries may retain historical winners and medians even after original detailed reports have been compacted. New cooldown-aware winners carry `timeShiftPolicy: 3` (Time Shift interval check and Bachram onset reset). Policy 2 is labeled “Older Bachram Boost interval rule”; policy 1 is labeled “Bachram Boost not checked (older result)”; unmarked results are labeled “Time Shift and Bachram Boost not checked (older result)”. Newer policy levels take priority before score comparison. Reattach matching original evidence to re-evaluate old results. Banked achievements are unchanged.

## Achievement eligibility

Two 21-tier DPS ladders use crit-neutral normalized score divided by the actual 10/30/60s duration. Exact boss-target hit evidence is required for DPS thresholds. Recorded Peak includes Time Shift-assisted results; Cooldown Aware obeys existing condition-487 overlap screening and condition-428 onset resets. Burst evidence may earn personal highlights for any duration no longer than its supplied window, including 60s from a 60s record; shorter windows cannot establish a 60s record. Relative improvement compares independently recorded sessions on the same live pooled baseline, not saved scores from incompatible reference damage.

## Imported independent burst evidence

Leaderboard and TS Burstboard exports use the same personal Rotation Highlights path for the tracked character and matching Arcana. 10-, 30- and 60-second candidates can be extracted only within a supplied window of sufficient length; no sequence is stitched across exports. All personal records are evaluated to find one best normalized winner per duration and mode (raw ranking need not match normalized ranking). The Vault's separate raw 10s damage observation is not the crit-neutral highlight score. Source labels identify the actual supplied duration and limited history. Matching detailed full report coverage takes precedence only with corroborating hit evidence; confirmed Time Shift evidence enriches the matching transient report view without altering stored reports. Repeated overlapping burst hits with stable recording identity are counted once in the pooled baseline. A supplied 60s window may establish a 60s highlight; 10/30s windows cannot.

Confirmed Time Shift intervals and uses are reconciled across same-recording windows when the recording ID or session ID plus start matches, never across different players or recordings. Player condition 487 intervals and explicit 58005 activation times are converted from absolute milliseconds to window-relative seconds. Apply the same half-open exclusion and exact expiration rules. Known override evidence without usable timing, or previously normalized comparisons whose condition data was discarded, permits Recorded Peak only until evidence is available. Bachram uptime without onset cannot establish a reset. Missing evidence is unknown; no artificial status or activation is created. The comparison `excluded` tag is ignored; the existing Rotation Highlights skill-name passive-proc policy is unchanged. Comparisons never grant report awards or archived medians. 30s full-report winners are included in new archive summaries; older compact archives need original evidence to calculate missing 30s records.

See [Leaderboard Burst Comparisons](21-LEADERBOARD-BURST-COMPARISONS.md).

### Evidence boundary

Leaderboard evidence is restricted to the individual exported windows, including for related achievements. Recording-wide auxiliary Song of Tuan data does not establish a music renewal or full-encounter achievement. Full-session evidence remains separate even when a recording ID and burst timestamps match. See [Achievement evidence](11-ACHIEVEMENTS-AND-RECORDS.md). Rotation scoring is unchanged.

## Source references

1. Rotation calculations: [`analysis.js`](../../Companion%20Files/analysis.js), [`rotation-reference.js`](../../Companion%20Files/rotation-reference.js).
2. Use and actor-evidence rules: [`skill-evidence.js`](../../Companion%20Files/skill-evidence.js), [`skill-use-rules.js`](../../Companion%20Files/skill-use-rules.js).
3. Vault interface and cooldown/shape maps: [`app.js`](../../Companion%20Files/app.js) (`RH_MIN_COOLDOWNS`, `RH_EXTRA_COOLDOWNS`, `RH_SKILL_SHAPES`).
4. [Duration and independent-record regression](../../tests/burst0322c_durations_test.js).
