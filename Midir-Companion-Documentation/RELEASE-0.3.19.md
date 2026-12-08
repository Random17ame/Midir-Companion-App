# Midir Companion 0.3.19 Draft — Desktop installation and profile migration

**Date:** 2026-12-08. Cumulative GitHub-ready source, based on 0.3.18.

## New functionality

- The extracted desktop app has an **Install Companion** header button. It is hidden on mobile, hosted pages and installed display modes; the existing mobile home-screen installation path is unchanged. No executable or local launcher is required. The portable HTML entry point and PWA manifest identity remain unchanged.
- Prepare a full Transfer ZIP, download it, then open the official [GitHub Pages app](https://random17ame.github.io/Midir-Companion-App/Midir%20Companion.html). A dedicated migration path permits Transfer preparation with Secret Sauce off without changing the regular Backup menu or restore visibility rules. Installation without transferring is also available.
- The optional direct handoff uses a browser-local Blob and `postMessage` between the original portable window and the fixed hosted destination. The random handshake token, expected window and origin are checked. No profile data appears in a URL or is uploaded. If the browser blocks direct transfer, restore the downloaded ZIP in the hosted migration dialog or through Settings → Your progress → Backup. Existing profile replacement still requires confirmation.
- The browser controls the native installation prompt and shortcut creation. If no prompt is available, install through Chrome or Edge's address-bar icon or browser menu. Verify hosted progress before retiring portable files. Updates follow the existing hosted service worker; this is not a separate GitHub Release downloader. Deployment of the cumulative source to the official Pages site is required for the new hosted migration dialog.
- No changes to combat scoring, save schema, asset inventory, or existing portable file location. The original local profile remains separate and unchanged.

## Verification

- Chromium test using the actual application, real Transfer ZIP creation/reading and simulated storage, origins, message events and installation prompt: migration visibility, locale labels, backup download, trusted window/token/origin checks, both restore paths, portable profile retention and native prompt state. Mobile and installed/hosted visibility checked; no actual native OS shortcut or real cross-origin browser transfer claimed.
- Existing portable backup and Midir 51 backup browser regressions pass at 1200/390/320px using simulated storage, including report retention and reattachment. Updated their outdated initialization fixture to include existing burst evidence hydration. Targeted combat and localization Node tests also pass.
- See [verification ledger](VERIFICATION.md) for limits. Direct `file://` navigation is blocked by the test environment. Actual hosted deployment, real browser cross-origin transfer, real IndexedDB persistence across launches, and native desktop installation remain unverified.

## Source references

1. [pwa.js](../Companion%20Files/pwa.js) — migration UI, native installation, guarded handoff.
2. [app.js](../Companion%20Files/app.js) — shared Transfer preparation and restore.
3. [Application entry](../Midir%20Companion.html), [styles.css](../Companion%20Files/styles.css), [i18n.js](../Companion%20Files/i18n.js) — compact localized control and dialog.
4. [service-worker.js](../service-worker.js) — new cache namespaces.
5. [desktop0319_migration_browser_test.py](../tests/desktop0319_migration_browser_test.py) — migration regression with environment doubles.
