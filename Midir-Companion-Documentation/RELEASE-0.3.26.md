# 0.3.26 — Persistent achievement evaluation and responsive Vault (2026-12-08)

- Store bounded disposable imported reward/date projections across restarts. Validate complete evidence and configuration fingerprints, release, result checksum and allowed dates/IDs; fall back to evaluation whenever reuse cannot be established. Earned records and backup formats remain unchanged.
- Render the Achievement Book independently of the Vault for open/close/page/chapter/detail interactions. Defer encounter and milestone panels until opened; retain only bounded latest-entry selections for display.
- Advanced hydration still reads the complete library; fingerprinting processes one record at a time, and a cold or changed profile still needs full scoring. No new database schema, backup limit, gameplay, scoring, achievement definition or art change.
- See [achievement guide](features/11-ACHIEVEMENTS-AND-RECORDS.md), [Vault guide](features/01-VAULT-AND-IMPORTS.md), [verification](VERIFICATION.md) and [changelog](CHANGELOG.md).
