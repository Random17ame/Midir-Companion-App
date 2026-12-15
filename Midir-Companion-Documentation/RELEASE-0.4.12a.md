# Arcana Companion 0.4.12a — Storage diagnostics and import errors

- Run a small local storage read/write/delete preflight before report import. Retry a failed initial storage setup when safe; do not automatically recover a blocked existing report index in place. Import stops before parsing if storage is unavailable, including legacy data-only fallback imports.
- Preserve native error names and storage stages, with specific advice for quota, denied storage access, blocked connections/timeouts, incompatible database versions and transaction failures. Stop the remaining batch after a confirmed storage write failure; previously committed reports remain stored. Original HTML and parsed detail retain their joint transaction and index rollback protection.
- Add **Test local storage** under Settings → Storage & Performance. It checks profile storage and both report database stores with temporary diagnostic values, not live reports. No diagnostic data is transmitted. Small probes cannot guarantee capacity for large files.
- Keep existing report formats, game content, artwork and achievement rules unchanged. The next planned content milestone remains authentic Gate 2 boss attacks during Horse DDR.

See [verification](VERIFICATION.md) for test scope and limits.
