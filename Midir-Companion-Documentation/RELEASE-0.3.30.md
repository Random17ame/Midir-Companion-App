# 0.3.30 — Lightweight recording browser (2026-12-08)

- Advanced Settings can search and paginate the report index, inspect one non-compact recording using the existing Skill Uses inspector, and open the original sandboxed report without full library hydration. No index mutation, award calculation or scoring changes.
- Optional lightweight Settings startup; automatically enabled for large advanced staged restores. Hidden and ignored in ordinary mode. Existing backup format and database schema unchanged; preference is an optional setting.
- Verified 5,000-entry index search, isolated detail reads and stale/missing-record handling; responsive panel fixture at 1200/390/320px and full injected app startup/inspection at 390px (storage double). Cross-record scoring, imports and analysis routes still require full evidence; individual inspector calculations remain main-thread. Native device speed, RAM and storage unverified.

See [Vault guide](features/01-VAULT-AND-IMPORTS.md), [Settings](features/16-SETTINGS-AND-APPLICATION.md), [architecture](COMPANION-REFERENCE.md) and [verification](VERIFICATION.md).
