# Midir Companion 0.3.16e — Midir 51 Compatibility

**Baseline:** 0.3.16d cumulative source. This is a compatibility and evidence-safeguard revision, not an importer redesign.

## Current behavior

- Recognize the Midir 51 explicit multi-player subset in manifest and embedded scope metadata. A strictly broader selected-player set or complete party can replace the narrower chosen report under the same recording ID; incomparable or equal scope variants retain the existing chosen report policy.
- Original usernames remain available for character matching and achievements; the embedded viewer retains original HTML and its privacy presentation. No independent Companion privacy preference or revision selector is added.
- Ownerless enemy conditions remain available for coverage/uptime but cannot grant inferred personal credit when the candidate player pool is explicitly incomplete. Direct attacker-ID credit remains. Sole Survivor and Last One Standing require full-party evidence; Against All Odds still qualifies when its two-teammate evidence is present.
- Scope metadata travels in Standard and Transfer. Previously discarded scope can be repaired from retained original HTML if identity and payload hash agree; compacted records require matching original reattachment. Previously banked archive awards are retained.
- Refresh offline cache identifiers and precache the five game-reference Ogham images introduced in 0.3.16c that were omitted from the prior cache list. No gameplay or artwork changes.

## Verification

See [VERIFICATION.md](VERIFICATION.md) for fresh browser checks, historical ZIP compatibility, storage limits and remaining field verification. Producer materials are unchanged in [reference/midir-51](reference/midir-51/SESSION-BUNDLE-SPEC.md). No live gameplay or actual physical device tests.

## Numbered source references

[1] `Companion Files/session-bundle.js` — scope validation.
[2] `Companion Files/app.js` — scope coverage, storage/backup and achievement safeguards.
[3] `Companion Files/analysis.js` — incomplete-party attribution.
[4] `tests/0316e_midir51_browser_test.py` — importer and evidence fixtures.
[5] `tests/0316e_midir51_backup_browser_test.py` — portable backup fixtures.
[6] `service-worker.js` — versioned offline cache.
[7] `tests/fixtures/Midir-51-Companion-Fixtures.zip` — original producer QA pack.
