# 0.3.24 — Performance and large-profile backups (2026-12-08)

- Disk-backed Transfer export where supported, optional native direct save, progress and export cancellation; ZIP range reads and staged original-file restoration. The larger Transfer path retains classic ZIP, individual-entry and structured-data limits; older/smaller backup formats remain readable.
- Pre-encoded exact native PNGs, deferred Theta/Crom artwork initialization, content-keyed artwork cache, local Settings diagnostics and stale temporary-data cleanup.
- No profile schema, gameplay, achievement or scoring changes. Full lazy report hydration, persistent derived achievement evaluation and worker processing remain future work. Native browser storage integration is not certified by simulated tests.
- See [backup guide](features/02-ARCHIVES-AND-PROFILE.md), [settings guide](features/16-SETTINGS-AND-APPLICATION.md), [verification](VERIFICATION.md), and [changelog](CHANGELOG.md).
