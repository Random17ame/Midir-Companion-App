# Archives, profiles and backup

**Applies to:** Midir Companion 0.3.23c.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Active and archived reports

- The Vault manages detailed active reports and historical archive summaries. Desktop retains at most **30 active detailed reports**; the phone policy defaults to **10**. The interface uses paginated lists.
- ZIP and identified HTML imports (including exact legacy ZIP duplicates of loose imports) are protected from destructive compaction. Their chosen original HTML and structured data remain in local storage when archived; existing archive credit logic retains one recording identity. Older unprotected compact archives keep summaries but not full report content. Preserve original exports and backups.

- Archived cooldown-aware winners distinguish the current Bachram reset-boundary model, the older full-interval Bachram exclusion, Time Shift-only screening, and unchecked historical results. Newly screened winners supersede older policy levels; banked credits are preserved. Newly extracted full-report archive summaries include 30s Recorded Peak and cooldown-aware sequences; older compact summaries require matching original evidence to compute missing 30s entries. Burst comparisons remain independent of archive winners and credits.

## Reactivation and duplicates

- Protected archived reports can return to active directly; compact-only report reactivation requires selecting the original compatible report file and passing its evidence fingerprint check. Importing the same recording should not award a second lifetime credit.
- The local archive uses browser-side IndexedDB where supported; browser site data removal can erase saved reports.

## Backups and device behavior

- Open **Backup** in Settings or the advanced Vault. The dialog contains a native Restore from backup picker (JSON or ZIP) and mode-dependent export buttons. With Secret Sauce off, the only regular Backup export is **Export** (the same Standard JSON), with progress-only help; report import and regular Transfer are unavailable. The explicit installation/migration flows are exceptions described below. With Secret Sauce on, Standard and Transfer are both available. Hover for descriptions or tap the information buttons on touch devices.
- **Standard:** version 3 JSON; saves supported minigame records, workshop progress, preferences, notes, archive summaries, recording identities, lifetime achievement credits and stored rotation summaries. Detailed report evidence and original HTML are omitted from the copy, not deleted from the live profile. Re-import verified original HTML, ZIP or compatible original exports to reconnect details. Comparison evidence must also be supplied again.
- **Transfer:** version 3 ZIP; recommended for moving to another device. Includes all Standard progress plus all currently retained detailed report data and original stored HTML/evidence. Previously compacted or omitted files still require originals. No separate files are needed for reports actually included in the ZIP.
- Both backup types retain tracked and simulated Ogham Rune tags and the global rune orientation preference through existing profile fields; older profiles default to untagged and horizontal.
- Restore requires replacement confirmation in both modes; report counts are previewed only in advanced mode. Restoring while Secret Sauce is off preserves that setting, even when restoring a backup from advanced mode. Older JSON backups are supported. Status and a direct retry link stay in the dialog if automatic download is suppressed. Preparation waits for report storage hydration, bounds individual stalled reads at 30 seconds, rejects missing promised evidence, prevents concurrent exports and blocks conflicting report operations. Mode changes revoke the prepared download link; a reload also loses it. A new backup must then be prepared.
- Limits: Standard/legacy JSON 200 MiB; Transfer 384 MiB compressed, 512 MiB uncompressed aggregate, 90 MiB per ZIP entry; 5,000 reports, 100,000 milestone records, 50,000 notes, 16 MiB supplemental training data, 20 comparisons. Actual browser RAM, IndexedDB and localStorage quotas may be lower. Transfer is bounded but not fully streaming on restore; do not assume the maximum fits a phone.
- Desktop and mobile are separate browser storage environments. GitHub Pages is static hosting, **not a synchronization service**. The native picker browses files selected by the user; Companion cannot scan the device filesystem. Keep external backups and original reports.

## Expanded achievement persistence

Keep existing achievement ledger identifiers and additive game counters through Standard/Transfer backups. Newly evaluated combat awards require available timed evidence; an old compact summary alone is not a new qualifying rotation or interval. Banked awards remain even if their source is removed; reattach original evidence or reimport comparisons to recover missing fields.

**Midir 51 scope compatibility (0.3.16e):** Standard and Transfer retain the chosen recording scope and stable identity. Matching original HTML can reattach to a Standard backup without adding a new recording. Older lost selected-player scopes are repaired only from verified original HTML; lifetime archive credits are not retroactively recalculated.

### Desktop migration

The portable desktop Install Companion flow prepares a full Transfer ZIP, even with advanced tools hidden, and optionally hands it to the official hosted PWA in memory. Restore uses the same confirmation and validation as ordinary backups. The local profile remains separate and unchanged; retain the downloaded ZIP until hosted progress is verified. The hosted iPhone/iPad install guide also permits optional full Transfer preparation with advanced tools hidden, using the same writer. Restore into the installed profile only if needed; preserve the browser profile and ZIP. See [Settings and application](16-SETTINGS-AND-APPLICATION.md).

## Mastery records and evidence

Backup extras now include optional `frames`, extended Pig Pursuit lifetime statistics, Cutting Chorus completed session records and Vertrag untouched four-giant trial count. No existing backup version or storage key is changed. Old backups lacking the new counters cannot reconstruct past play.

### Music renewal evidence retention

New compact archive summaries retain observed Tuan renewal facts by recipient, condition and onset plus dual-category encounter bounds. These preserve unfinished lifetime progress, not just earned awards. Full and compact copies of the same recording deduplicate. Old compact archives without these facts cannot reconstruct them; reselect the verified original report if available. Standard backups include the additive summary field; Transfer backups preserve full records. End-to-end backup/restore verification for this field remains outstanding.

## Source references

1. Storage, backup and archive operations: [`app.js`](../../Companion%20Files/app.js).
2. Export conversion: [`session-import.js`](../../Companion%20Files/session-import.js).
3. Portable ZIP writer/reader: [`profile-backup.js`](../../Companion%20Files/profile-backup.js).
4. [Backup UI regression](../../tests/profile0316_portable_backup_browser_test.py), [migration](../../tests/desktop0319_migration_browser_test.py).
