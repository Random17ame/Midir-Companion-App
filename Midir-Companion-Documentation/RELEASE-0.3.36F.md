# Midir Companion 0.3.36f — Backup storage and restoration

Installation and migration backups prefer disk-backed preparation where available. The bounded cross-window handoff remains limited; large backups can be restored manually. Restore preparation can be cancelled before the replacement transaction. Successful replacement deletes recordings belonging only to the previous profile, while rollback preserves them. Legacy writes are queued individually. No data format changes. See the [verification ledger](VERIFICATION.md) for results and limits.
