# 0.3.29 — Staged structured backup restoration (2026-12-08)

- Transfer ZIP restoration validates and stages structured records individually, preserves archive ordering and scope repair, then copies records and original files sequentially in the existing replacement transaction.
- Disk-backed Transfer no longer has a 512 MiB aggregate structured-data ceiling. Individual-entry, report count, ZIP64 archive, Standard/legacy JSON and Blob bounds remain.
- Large restored libraries start in Settings; full advanced evidence views still require hydration. No new backup or database schema.
- Verified real file-backed 540+ MiB structured ZIP and transactional mock rollback, ordering and identity checks. Native browser/device and memory benchmarks remain unverified.

See [backup guide](features/02-ARCHIVES-AND-PROFILE.md), [architecture](COMPANION-REFERENCE.md) and [verification](VERIFICATION.md).
