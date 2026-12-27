# Vault and report imports

**Applies to:** Arcana Companion 0.4.63a.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Import contract

- Imports compatible combat-report `.html`, `.htm`, `.json` and `.ndjson` files, plus `.zip` session bundles; the single-file browser-safety limit is **90 MiB** (`90 × 1024 × 1024` bytes). Large imports can still be limited by available device memory or browser storage.
- Embedded JSON in compatible HTML is parsed directly instead of constructing an entire report DOM. Hosted browsers parse individual HTML/JSON/NDJSON reports in a disposable local worker using the canonical parser, including compact archive reactivation. Unsupported/failed workers fall back to local parsing; invalid reports remain rejected. Stable identity checks, source hashing, report validation, comparison parsing and persistence remain on the main thread. Multi-encounter and multi-gate reports are retained as a **single recording**; there is no built-in gate-splitting importer.
- Reports are converted into normalized encounter, player, target, skill-use and damage evidence when those fields exist. Missing evidence remains missing rather than inferred.

## Native ZIP bundles

- In **Settings → See Secret Sauce → The Vault → Import sessions / reports**, select one or more ZIPs, loose reports, or a mixture, or drop them on the import card. No manual extraction or network service is required. The existing individual HTML parser and evidence rules are reused.
- Midir 49.a universal ZIPs contain root `manifest.json` and complete original HTML reports. The reader supports classic ZIP STORE (0) and raw DEFLATE (8) using the current browser's native `DecompressionStream`. Entry decompression and CRC validation use a bounded dedicated worker on supported hosted browsers, with a local fallback. ZIP64 remains unsupported for producer/session bundles; it is limited to disk-backed profile Transfer archives. Manifest-free legacy ZIPs scan HTML entries; unrelated non-HTML entries are reported unsupported. Retired 49 JSON-only bundle entries and nested ZIPs are explicitly unsupported. Unpack the outer QA distribution before selecting individual sample ZIPs.
- The reader checks exact entry membership, manifest version 1, evidence versions, scope, timestamps, ID syntax, CRC-32, optional paired SHA-256 hashes, payload agreement, directory/local headers, UTF-8 paths, and duplicate/traversing/encrypted/linked entries. A present invalid manifest is never treated as legacy. Limits: 2,048 archive entries, 90 MiB per entry, 8 MiB manifest, and 384 MiB desktop / 128 MiB mobile for both compressed archive size and total declared uncompressed bytes. Actual output is bounded before copying. Browser RAM/quota may impose lower limits. Select smaller bundles if needed.
- Recording identity is authoritative where present. Same recording/scope/payload SHA-256 is an exact duplicate, including individually imported HTML. A different hash within an existing scope is recorded as a revision, not another run. Different scopes are variants. Retain the first chosen report and original HTML for equal/incomparable scope; a strictly broader scope replaces narrower chosen data under the same local ID. Revision/variant metadata is retained; unselected HTML alternatives are not stored, and there is no revision-selection UI. Legacy reports lack durable IDs; exact byte matches are recognized after 0.3.13b, and potential older overlaps require a user decision (not proof of identity). Choosing to import an ambiguous older report separately may duplicate statistics.
- Entries are processed sequentially with progress and separate imported, duplicate, revision, scope-variant, unsupported and rejected counts. Validated entries are committed independently; a corrupt entry does not invalidate already committed reports. A bad directory or manifest rejects the entire archive before report commits. ZIP/identified HTML storage failure rejects the entry rather than storing incomplete data. The existing legacy standalone data-only fallback remains when IndexedDB is unavailable.
- Original report HTML is retained as lossless UTF-8 text; the viewing copy alone adds CSP and existing mobile helpers. The same sandboxed original viewer renders charts and controls. Do not trust unknown reports merely because they contain a manifest; hashes provide integrity, not authentication.

- Midir 51 adds explicit multi-player `scope.playerIds`. IDs remain strings; selected-player scopes are compared as sets. A proper superset replaces a narrower chosen report, while overlapping incomparable scopes remain alternate representations. Scope fields must agree with the embedded selected-player session. `reportDisplay.privatePlayerIds` masks the original viewer only; Companion uses the actual structured names, and equal-scope privacy revisions follow the existing first-import policy.
- Previously imported Midir 51 chosen scopes can be repaired from their retained HTML after verifying recording ID and payload hash. Compacted reports lacking original HTML require reattachment of the original export to recover the lost scope; earlier banked archive achievements are retained.

Current producer contract: [Midir 51 specification](../reference/midir-51/SESSION-BUNDLE-SPEC.md), [manifest schema](../reference/midir-51/SESSION-BUNDLE-MANIFEST.schema.json), [handoff](../reference/midir-51/COMPANION-HANDOFF.md). Historical contract: [Midir 49.a specification](../reference/midir-49a/SESSION-BUNDLE-SPEC.md), [manifest schema](../reference/midir-49a/SESSION-BUNDLE-MANIFEST.schema.json), and [handoff](../reference/midir-49a/COMPANION-HANDOFF.md). See [release](../RELEASE-0.3.13.md) and [verification](../VERIFICATION.md) for limitations.

## Vault and report viewing

- Pending recording calculations keep the Vault shell, indexed report list, import and personal milestone controls available. An indeterminate progress indicator identifies pending work; unavailable counts and scores use dashes, and dependent award details wait for a valid projection. Preserve character drafts, scroll and open history panels when results arrive. Completed compact results are reused across navigation until their inputs change. Import feedback remains visible without a full-page busy screen.

- Rotation reference summaries are rebuilt lazily for new or revised recording groups when an advanced rotation route needs them. Indexed imports commit individual reports and rebuild milestones through sequential reads. Eligible hosted Vault profiles prepare cached compact facts and streamed awards without full-library hydration. Scope recovery and destructive legacy compaction retain the full-evidence fallback; import parsing and original HTML retention are unchanged.

- Advanced **Settings → Saved recordings → Browse saved recordings** searches the lightweight report index by file name, encounter or local recording date; newest imports appear first, ten per page. Inspect data loads one detailed record and reuses the existing Skill Uses table and timeline for player/attempt selections; opening a saved report uses the existing sandboxed full-screen reader. Compact archives cannot be inspected without their original export. This read-only panel does not import, reassign, archive, remove, score cross-record achievements or hydrate the full library.
- Closed Encounter-Specific Records and Earned Milestones panels do not calculate or render history until first opened; independent history and report reads show local progress without blocking the page. Once filled, the panel retains its DOM during close/reopen; a full Vault render refreshes it. Achievement Book navigation does not rerender the Vault.
- The Vault and read-only personal milestones are available without enabling advanced features. **Settings → See Secret Sauce** reveals the import controls, detailed report viewing, further analysis and related awards.
- Saved original HTML reports can be opened interactively; the phone reader provides full-screen viewing, scatter jump, display zoom, fit and close controls. Desktop supports inline and new-tab options. ZIP and identified HTML reports remain viewable in the Archive; previously compacted archives require the original export to reactivate.

## Evidence and safeguards

- Skill attribution, actor verification, per-encounter Arcana identification, duplicate handling and boss-clear claims are conservative. A report without a particular observation does not prove that the event did not happen.
- Imported user HTML runs in a sandboxed opaque-origin report frame. A viewing-copy content security policy blocks external resources and connections; the parent frame policy limits frame navigation to local URLs. The user should nevertheless treat unknown combat-export files as untrusted and keep backups.

## Leaderboard burst comparisons

Personal Bests HTML comparison exports embedding `script#burst-data` use a **separate** import/viewer path rather than `midir-companion` v1. The Vault presents up to eight entries per supplied 10/30/60-second duration with a best observed rolling 10s **within the selected exported window**, a skill breakdown, and separate observed-use markers. Comparison data is stored separately and included in Transfer backups; Standard retains only its index metadata. Choose duration, then player or personal ranked record; multiple ranked records do not count as multiple players. It contributes to personal 10/30/60s Rotation Highlights and supported individual evidence achievements without complete encounter or archive credits. Time Shift intervals are player-specific and exact expiration is eligible. See [`21-LEADERBOARD-BURST-COMPARISONS.md`](21-LEADERBOARD-BURST-COMPARISONS.md) for schema limitations.

## Mastery records and evidence

For future negative-condition achievements, the structured player object may supply explicit complete `conditionCoverage` spans in relative seconds; absence without coverage is unknown. This optional producer contract requires real-export verification. Timed raw player and target conditions remain authoritative.

The ZIP reader uses file slices for its directory, local headers and individual entries rather than buffering the entire compressed archive. The ordinary report-import safety limits and evidence checks are unchanged. The separate profile restore path has its own disk-backed backup contract.

## Responsiveness

The Vault initializes only saved or already loaded progression providers. The Book remains available while recorded results are pending. Indexed milestone input/checksum stamps avoid redundant detailed evaluation; changed evidence invalidates the stamp. Report selection updates in place.

### Storage diagnostics

If an import is blocked by local storage, Companion now reports the storage stage, native browser error name and suggested recovery steps. Settings → Storage & Performance → Test local storage checks read/write access using temporary values. A blocked existing index requires recovery or reload; do not clear browser data without a backup. A successful small probe does not guarantee enough space for large files. Imports stop before parsing if the required storage is unavailable, or after the first confirmed storage write failure. Previous committed reports are retained.

## Source references

1. Import, parser, Vault and viewer: [`app.js`](../../Companion%20Files/app.js), [`session-import.js`](../../Companion%20Files/session-import.js), [parser worker](../../Companion%20Files/import-worker.js), [parser parity](../../tests/import0335_worker_test.js).
2. ZIP transport and metadata: [`session-bundle.js`](../../Companion%20Files/session-bundle.js).
3. Evidence rules: [`analysis.js`](../../Companion%20Files/analysis.js), [`skill-evidence.js`](../../Companion%20Files/skill-evidence.js), [`skill-use-rules.js`](../../Companion%20Files/skill-use-rules.js).
4. [Lightweight recording browser tests](../../tests/storage0330_library_test.js), [responsive fixture](../../tests/recording0330_library_browser_test.py).
