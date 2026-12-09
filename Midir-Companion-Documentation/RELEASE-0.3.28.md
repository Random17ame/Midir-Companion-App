# 0.3.28 — Route-aware recording hydration (2026-12-08)

- Indexed advanced profiles can start in independent views without hydrating recording details. Evidence views and imports require single-flight full hydration before use; simulator reference and Rotation Crafter retain their recorded-damage inputs.
- Advanced Settings can release loaded recording references and transient derived caches without deleting the underlying profile or stored evidence. Related views reuse loaded data until explicit release or disabling advanced mode.
- Existing backup formats, scoring, recording dates and storage limits are unchanged. Full library hydration remains required for evidence views and advanced restore.
- See [archive guide](features/02-ARCHIVES-AND-PROFILE.md), [Settings guide](features/16-SETTINGS-AND-APPLICATION.md), [verification](VERIFICATION.md) and [changelog](CHANGELOG.md).
