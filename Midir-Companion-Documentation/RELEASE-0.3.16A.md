# Midir Companion 0.3.16a — Secret Sauce-aware Backups

**Baseline:** 0.3.16 cumulative source. **Scope:** backup presentation and mode-aware restore/import controls. Existing backup formats, limits, gameplay and persistence schemas remain unchanged.

## Changes

- With Secret Sauce off, Settings → Backup presents a single full-width **Export** button (Standard JSON) plus the existing native restore picker. Hover and touch help describe only progress, achievements, inventories, notes and settings. The filename is `Companion-Backup.json`.
- Report import controls and selection are disabled in ordinary mode; Transfer export is unavailable. Enabling Secret Sauce restores the advanced Vault, Standard and Transfer choices and their existing descriptions.
- Both modes accept compatible JSON and ZIP backups. Restoration while Secret Sauce is off keeps it off even if the restored profile was in advanced mode; report counts are omitted from ordinary-mode confirmation and success messages. Hidden data is retained according to the backup format. Switching modes invalidates prepared download links so an old advanced download is not exposed in ordinary mode.
- English, Korean and Spanish labels/help and offline cache identifiers updated.

## Verification

- `tests/profile0316_portable_backup_browser_test.py` — PASS at 1200/390/320px: ordinary Export download and restore, progress/notes, advanced Transfer restore while off, no report controls or report tooltip text, direct report/Transfer action guards, re-enabling advanced controls, and previous Standard/Transfer/legacy restoration and reattachment tests.
- Core 17/17 and general interactions 9/9 PASS. Syntax and archive checks performed.
- Chromium tests use simulated storage. Actual native mobile file selection, real IndexedDB transactions across restarts, Safari/Firefox, maximum-size backups and hosted PWA refresh remain unverified.

## Numbered source references

[1] `Companion Files/app.js` — mode-aware dialog, import guard and restore preference.

[2] `Companion Files/styles.css`; [3] `Companion Files/i18n.js` — single-column presentation and localized help.

[4] `tests/profile0316_portable_backup_browser_test.py` — expanded regression.

[5] `service-worker.js`; `Midir Companion.html` — release and cache identifiers.
