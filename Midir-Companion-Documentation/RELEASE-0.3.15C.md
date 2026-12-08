# Midir Companion 0.3.15c — Profile Backup Reliability

**Baseline:** 0.3.15b cumulative source. **Scope:** profile export feedback, reliability and download recovery; no backup schema or gameplay changes.

## Changes

- Show backup preparation, success-ready and failure feedback next to Export profile backup in Settings and the Vault. Prevent overlapping export operations and defer conflicting report operations during preparation.
- Await report storage hydration, bound stalled storage reads, and reject missing promised HTML/evidence rather than silently omit it. Check existing restore safety limits (40 MB per stored file, 175 MB aggregate stored data, 200 MB serialized backup and existing record limits). Do not delete user data or silently truncate the backup.
- Retain the prepared JSON blob and a visible Download prepared backup link until another preparation or page reload. Automatic download is best effort; the direct link allows a fresh user gesture if the browser suppresses it.
- Retain version 2 JSON format, supported training state, and original HTML/evidence. Localize new static feedback and download labels; dynamic errors may remain English.

## Verification

- `tests/profile0315c_backup_browser_test.py` — PASS at 1200/390/320px: actual Chromium JSON download from Settings and Vault; simulated suppression of automatic click and real manual retry; original archived HTML preserved; missing/oversize stored file rejection; restored backup through chooser; no horizontal overflow or page errors.
- `tests/mobile0312b_burst_orientation_test.py` — PASS; existing comparison evidence backup assertion updated to read the prepared blob.
- Core regressions 17/17 and general interactions 9/9 PASS. JavaScript syntax PASS.
- Fresh-profile export worked in the prior release under Chromium; the specific field failure is not reproduced without the affected browser/profile. Storage is simulated in these browser tests; real IndexedDB, large actual profiles, Safari/iOS and hosted PWA download/refresh remain unverified. Existing size limits remain; no split or progress-only backup format introduced.

## Numbered source references

[1] `Companion Files/app.js` — preparation, download recovery and backup validation.

[2] `Companion Files/styles.css` — inline status and retry link.

[3] `Companion Files/i18n.js` — localized static labels.

[4] `tests/profile0315c_backup_browser_test.py` — export/restore and failure regression.

[5] `tests/mobile0312b_burst_orientation_test.py` — existing evidence backup check.

[6] `service-worker.js` — release cache namespaces.
