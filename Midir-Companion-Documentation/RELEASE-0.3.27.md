# 0.3.27 — Background ZIP processing and large Transfer archives (2026-12-08)

- Supported hosted browsers use a dedicated worker for bounded ZIP entry compression, decompression, UTF-8 encoding and CRC; one job at a time, transferable output, idle shutdown, timeout and portable fallback.
- Disk-backed Transfer archives automatically use ZIP64 directory offsets and end records when the classic ZIP boundary is crossed. Older classic ZIP and JSON backups remain supported. ZIP64 is limited to the single-disk Companion profile format, not arbitrary ZIP64 or producer session imports.
- No removal of structured-data, individual-entry, record or in-memory backup limits. Main-thread JSON parsing, advanced hydration and native-device verification remain outstanding.
- See [backup guide](features/02-ARCHIVES-AND-PROFILE.md), [verification](VERIFICATION.md) and [changelog](CHANGELOG.md).
