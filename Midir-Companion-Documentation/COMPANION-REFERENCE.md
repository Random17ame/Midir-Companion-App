# Architecture, import and persistence reference — 0.3.23c

The accompanying **0.3.23c** cumulative source is authoritative for this reference. Historical implementation changes are documented in [CHANGELOG.md](CHANGELOG.md).

## Static application and runtime

- `index.html` is the site entry point; `Midir Companion.html` loads the actual application through bundled scripts, assets and CSS under `Companion Files/`.
- `app.js` owns the shell, Vault, navigation, major state orchestration, backup and report viewing; individual games/simulators expose local state functions.
- `pwa.js` also guides desktop `file:` users through portable-to-hosted migration. The fixed official HTTPS destination receives an optional local Blob via `postMessage` after an explicit action; the sender checks exact destination origin, window and random token, the receiver checks opener, opaque origin and token, and restore requires confirmation. The downloaded Transfer ZIP is the fallback. No change to storage keys or manifest identity.
- `pwa.js` provides one contextual header control for secure hosted desktop/mobile browsers. Native prompt state remains in memory; installed display modes and current-page installation events hide the button. On iOS/iPadOS the optional backup calls the existing full Transfer writer without enabling advanced menus. Restore stays explicit and uses ordinary validation. The former mobile-only install slot is removed to avoid duplicate controls.
- `manifest.webmanifest`, `service-worker.js` and `Companion Files/pwa.js` implement HTTPS-hosted installability and offline asset caching. GitHub Pages is hosting only, with no backend storage or account synchronization.

## Report evidence and imports

- Compatible HTML/JSON/NDJSON imports and individual ZIP entries are capped at **90 MiB per file**. Parsing can additionally fail when device RAM/quota is insufficient.
- Embedded structured report JSON is read from HTML source without constructing a full report DOM; the entire file is still loaded as text during import.
- Multi-encounter recordings stay one session; importer gate subdivision is **not implemented**.
- Player and Arcana attribution requires encounter-appropriate actor evidence. Imported hit events, skill observations and boss-state records are different evidence types. Unobserved events are not invented.
- `session-bundle.js` validates classic ZIP bundles, manifests and SHA-256, then the same individual importer stores original HTML and normalized evidence. Durable recording identities and scope/revision metadata live in the existing report detail store. ZIP and identified HTML archives retain original HTML and details. The Vault also tracks older compact summaries and lifetime achievements. Reactivating a compact archived entry requires an evidence-matching original export.

- Midir 51 selected-player scopes retain `playerIds` in `bundleIdentity.scope`; `playerScope` is the parsed session scope. An original HTML hash match can repair previously discarded selected-player scope metadata during hydration or Transfer restore. Full-party survival credit and inferred ownerless debuff attribution are withheld for known partial parties; enemy-condition coverage remains independent.

- Cooldown-aware Rotation Highlights exclude the selected player’s Time Shift condition 487 interval and treat condition 428 (Bachram Boost) onset as a one-time reset boundary. No window can cross a reset; start/end equality is allowed. Natural cooldowns apply after onset, with ongoing hit budgets preserved. Explicit actor-attributed 58005 uses the 60s safeguard only when no corresponding positive-duration condition interval is known. A confirmed expiration permits consideration at that exact time. Recorded Peak and raw evidence remain unchanged. New archived candidates carry `timeShiftPolicy: 3`; policy 2 used the older Bachram interval exclusion, policy 1 checked Time Shift alone, missing policy checked neither. Older winners are labeled; new policy ranks above old before score comparison.

- The independent burst adapter reads `script#burst-data`, stores normalized evidence in IndexedDB, hydrates a transient rotation cache at startup/restore, and supplies 10/30/60-second candidates within each supplied duration. It never creates a complete report or archive award. Known matching full report coverage takes precedence, repeated overlapping burst hits are deduplicated for the pooled reference, and no candidate spans multiple exports. The same pooled reference may rescore a full-report 60s candidate; the evidence for its sequence remains a full report.

## Browser storage and backups

- User preferences, gameplay state and simulated inventories use application/local-module browser storage; report HTML and archive-related records use IndexedDB where available.
- Portable backup v3 uses `type: "midir-companion-backup"`, `version: 3` and `mode: "standard"` or `"transfer"`. Standard is JSON with compact report records and no original report files. Transfer is a classic ZIP with `profile.json` (ordered report IDs and file IDs), `details/<index>.json` and `files/<index>.txt` (stored original HTML or comparison evidence). The ZIP reader validates directory paths, CRC, declared/actual entry sizes, manifest membership and IDs. STORE and native raw DEFLATE are supported. Old JSON backups are accepted. No network is used.
- Standard builds archive summaries/credits in a detached snapshot; the live profile is not compacted. Verified matching original reports can reattach without another recording or lifetime award. Previously compacted data cannot be manufactured by Transfer. Restoration validates before the IndexedDB details/files transaction and attempts to roll back the profile index on transaction failure. Supplemental module saves retain their existing separate localStorage behavior; crash-proof cross-store atomicity is not claimed.
- Backup preparation waits for report hydration, validates stored evidence and restore limits, and exposes a temporary local blob download link until another export or page reload. The backup format changes, not the persistent profile schema. Ordinary mode presents Standard as Export, disables report selection, hides Transfer and uses progress-only help. Restore accepts existing formats without enabling Secret Sauce when currently off. Mode changes revoke prepared download URLs and rebuild the option controls.
- Desktop supports up to 30 active detailed reports; the mobile policy defaults to 10. Never treat a GitHub repository as a private user-data store. Back up before browser resets, origin changes or migration between desktop and phone.

## Ogham inventory metadata and appearance

- Optional `state.ogham.runes[].arcanaTag` and `state.ogham.simulatedRunes[].arcanaTag` use stable Arcana IDs (`ek`, `hs`, `dd`, `as`, `sg`, `ev`, `ag`, `fa`, `mp`, `bb`) or an empty string. Missing or invalid values normalize to untagged. `inventoryPrefs.sort` accepts `arcana` in addition to the previous modes. Tags are descriptive and never affect effects, slot eligibility, loadouts, grouping, favorites or spending. Explicit Update Saved Rune preserves its tag; new copies start untagged.
- `state.settings.runeOrientation` is `horizontal` (default for old profiles) or `vertical`. Both are ordinary profile fields carried by existing Standard/Transfer backups; no backup schema change. `app.js` sets the root data attribute, and CSS rotates the image only by −90° in vertical mode. The same 26 centered 80×80 RGBA PNGs are used in both modes; all are precached. No provisional images remain.

## Practice games and integration

- Dedicated game engines include `theta-rhythm.js`, `vertrag-survival.js`, `as-chicken-invaders.js`, `ev-defense.js`, `mp-rhythm.js` and others. Training rules, simulated rates and stored rewards are not official Mabinogi game measurements.
- Mobile gameplay support varies by activity. Cutting Chorus has touch aiming and separate skill-trigger controls and is accessible through its mobile Arcana hub entry. The legacy generic keyboard-only drill remains gated; Cutting Chorus still needs physical-phone usability verification.

## Achievement counters and evidence

The achievement book evaluates `minigameAwards()` and `achCombat()` in `app.js`; chapter definitions are localized. Bandit `exploration`, Herb `chest.gathered`/`huge` and challenge records, Ogham `achievementStats` and Oath `achievementStats` are additive fields in existing save/export shapes. `burst-comparison.js` adds `musicEvidenceVersion: 1` independently of rotation evidence. No new persisted key or archive policy identifier is required for these additions; the existing Rotation Highlights archive policy remains 3. See the [Achievement guide](features/11-ACHIEVEMENTS-AND-RECORDS.md).

## Sacred Guardian Echostone state

The existing SG workshop state v1 stores `playerStats.echo` (`confirmed`, `rolls`, `available`, `reserved`) and optional `dex` alongside exact `base` stats. This is additive; legacy profiles have no confirmed equipment and derive minimum rolls from above-cap observed primary stats. A Confirm is descriptive, an Apply is a delta, and a Reset or completed fresh stat disclosure clears confirmation without retroactively modifying snapshots. See [Oath guide](features/08-SACRED-GUARDIAN-OATH.md).

## Timed achievement evidence and archive retention

`app.js` reads individual timed boss hits for activation and intersection damage; full party awards require explicit all-player scope and a shared target/window, never independently aligned burstboards. `player.conditionCoverage` accepts explicit complete `{start,end,complete:true}` spans (relative seconds) for negative-condition proofs. The producer contract is provisional until a real export confirms it; missing coverage is unknown. Tuan uses unmerged recipient condition rows: exact semicolon-delimited `MCABTE:b:true` is direct extension evidence (680/192/193); a conservative measured renewal pattern is the fallback. `attackerId` remains caster attribution, distinct from recipient `entityId`. Burst evidence cannot enter this path. New archive summaries optionally include `tuanEvidence` with recipient name/ID, renewal condition/onset/observed duration/caster/evidence kind and dual-category encounter bounds. No schema bump. Older compact summaries lack these facts. Pig, rhythm, frame and Vertrag counters use existing local backup extras, with new optional `frames`; old backups do not require it. See [Achievement Book](features/11-ACHIEVEMENTS-AND-RECORDS.md).

## Achievement state and persistence

`achievementCombatFacts`, `sandboxPractice`, `academyMastery` and per-game additive challenge records retain achievements without new storage keys. The existing profile and module export/import paths are used. Full round-trip testing for every new counter is outstanding. Hidden eligibility derives from banked IDs, not a separate reveal flag.

## Current Litany and impact refinement

Litany uses an additive `dissonanceModelChosen` preference within the existing calculator object; no storage key/schema bump. Old unmodified manual defaults and the 0.3.22a hypothetical selection adopt the revised provisional model, while custom manual and proportional settings survive. Explicit legacyHypothetical selection retains the 0.3.22a coefficients. No schema change. Impact attribution uses per-player, per-proc ratios within each analyzed evidence window; banked awards remain intact.

## Static icon atlas

1,085 original static skill and condition PNGs were packed into six RGBA raster pages grouped by original category/dimensions (maximum page side 1,024px). Each rectangle has a four-pixel transparent gutter on every side; no blending, cropping of transparent edges, resampling, or palette reduction is performed. `icon-atlas-data.js` stores the zlib-compressed pixel planes, exact rectangles, and SHA-256 hashes of the original RGBA pixels. `icon-atlas.js` extracts a rectangle synchronously and generates a native-size PNG data URL, memoized per logical ID. All existing `<img>` and canvas layout, CSS and animation paths are unchanged; the browser never samples adjacent cells. `icon-atlas-zlib.js` is pako 1.0.11 (MIT, bundled license); it handles only the trusted bundled art. The three classic scripts are loaded before icon consumers and precached in the offline shell, with no external requests, image fetch, canvas readback, or async initialization required.

The logical `assets/icons/...` IDs in the registry are retained for source identity; the old directory is deliberately absent. For new icons, unpack outside the shipped tree using `python tools/build_icon_atlas.py --unpack "Companion Files/icon-atlas-data.js" /tmp/midir-icons`, add/replace original-size images in the appropriate `skills` or `conditions` subdirectory, then `python tools/build_icon_atlas.py /tmp/midir-icons` from the repository root. This recreates exact RGBA pixels, not original PNG file bytes. Re-run `node tests/icon_atlas0323_test.js` (update expected counts deliberately for catalog additions), and the browser test. Never place the unpacked sources back into the distributed app. Keep the original root `icons/` PWA assets, plus all existing game animation sheets, untouched.

## Source references

1. [Application shell and import/backup logic](../Companion%20Files/app.js)
2. [Analysis](../Companion%20Files/analysis.js), [skill evidence](../Companion%20Files/skill-evidence.js), [use rules](../Companion%20Files/skill-use-rules.js)
3. [PWA](../Companion%20Files/pwa.js), [manifest](../manifest.webmanifest), [service worker](../service-worker.js)
4. [Theta](../Companion%20Files/theta-rhythm.js), [Vertrag](../Companion%20Files/vertrag-survival.js), [Invaders](../Companion%20Files/as-chicken-invaders.js)
5. [Rotation Highlights cooldown floors and skill-shape rule inventory](ROTATION-SKILL-RULES-INVENTORY.md)
6. [Session bundle reader](../Companion%20Files/session-bundle.js), [profile backup](../Companion%20Files/profile-backup.js), [burst comparison](../Companion%20Files/burst-comparison.js).
7. [Ogham](../Companion%20Files/ogham-runes.js), [Litany](../Companion%20Files/hs-litany-lab.js), [atlas resolver](../Companion%20Files/icon-atlas.js), [atlas builder](../tools/build_icon_atlas.py).
