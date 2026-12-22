# Arcana Companion 0.4.36

## Offline updates

- The offline-ready control now checks the live release version without reading the offline cache.
- A newer release changes the control to **Updates Available**. Clicking it downloads or reuses the prepared update and verifies the staged offline files.
- Confirm the restart after the update is prepared. Other Companion tabs and installed-app windows must be closed before activating it. Saved progress and preferences are not cleared; an active practice session ends when Companion restarts.
- A lightweight check runs on launch, reconnect and periodically while visible. A browser may independently prepare an update in the background; the button reuses it.
- The old release remains usable if the connection or preparation fails. The release probe is served outside the offline cache.
- Users still running a version older than 0.4.36 need to close all Companion tabs/windows and reopen online once to receive the new updater.

## Validation

- Automated worker and UI doubles cover offline readiness, update discovery, download/retry, activation with one window, rejecting multiple windows and incomplete cache, and restarting on controller change.
- This release is cumulative from 0.4.35.
