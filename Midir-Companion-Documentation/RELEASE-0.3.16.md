# Midir Companion 0.3.16 — Portable Profile Backups

**Baseline:** 0.3.15c cumulative source. **Scope:** unified backup UI, portable backup formats, larger bounded backup limits and evidence reattachment. No gameplay mechanics changed.

## Changes

- One Backup button per Settings / advanced Vault page. Dialog provides native JSON/ZIP restore selection, Standard and Transfer exports, hover tooltips, tap-accessible help, confirmation and prepared-download retry.
- Standard JSON v3 retains progress and archive summaries/credits; original report data is omitted from the detached backup snapshot. Verified report reattachment uses existing recording identities/fingerprints. Transfer ZIP v3 includes all currently stored details and original files, with per-entry STORE/DEFLATE compression. Earlier compacted/omitted reports still need their originals. Existing version 1/2 and unversioned JSON backups remain accepted.
- New safety limits: 5,000 reports, 100,000 milestone records, 50,000 notes, 16 MiB extras, 20 comparisons; 90 MiB per Transfer entry, 384 MiB ZIP, 512 MiB aggregate extracted bytes. Standard/legacy JSON limit stays 200 MiB. These are safety ceilings, not tested device capacity guarantees.
- Validate archive before writing; details and file writes share an IndexedDB transaction, with attempted profile-index rollback on failure. Existing supplemental module saves remain separate. Transfer restore still holds decompressed records in memory. No automatic synchronization or filesystem scanning.

## Verification

- `tests/profile0316_portable_backup_browser_test.py` — PASS 1200/390/320px with simulated storage: actual downloads, manual retry, Standard compact snapshot without source deletion, original HTML and report reattachment, one archived achievement credit, Bandit Hunt and herb progress, notes, legacy v2 restore, missing file rejection, 90 MiB entry rejection (desktop), touch help and no horizontal overflow/page errors.
- `tests/0313_bundle_reader_test.js` — PASS nine producer archives, 128-report bundle and ZIP security checks. Core 17/17 and general interactions 9/9 PASS. Existing mobile comparison evidence backup/reader regression PASS.
- Real IndexedDB persistence, storage-failure transaction behavior, maximum-sized Transfer restore, actual cross-device file transfer, physical phones, Safari/Firefox and hosted PWA refresh remain unverified. No promise that every device can process the safety ceilings.

## Numbered source references

[1] `Companion Files/app.js` — unified dialog, detached Standard snapshot, restore and identity handling.

[2] `Companion Files/profile-backup.js`; `Companion Files/session-bundle.js` — bounded classic ZIP transport.

[3] `Companion Files/styles.css`; `Companion Files/i18n.js` — responsive UI and localized static help.

[4] `tests/profile0316_portable_backup_browser_test.py` — browser regression.

[5] `service-worker.js`; `Midir Companion.html` — offline packaging and version labels.
