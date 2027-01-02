# Arcana Companion — Application Files (0.4.94b)

This directory contains the scripts, CSS, icons, sprites, and other assets used by Arcana Companion. The app is launched through `../index.html` for HTTPS hosting or `../Arcana Companion.html` for new local desktop use. Keep the legacy `../Midir Companion.html` launcher for existing file-origin profiles. Keep its directory name and asset structure unchanged.

**Application version:** 0.4.94b. New features increment the numeric patch version and reset the letter (0.4.0b → 0.4.1); minor adjustments, fixes and visual changes increment the letter (0.4.2 → 0.4.2a). Historical release and test identifiers remain stable.

## Packed static icons

`icon-atlas-data.js` retains the six canonical RGBA pages, exact rectangle map and source hashes. `tools/build_icon_pack.py` generates `icon-packed-data.js` with independently encoded native PNGs; `icon-packed.js` resolves the logical IDs without runtime compression/decompression. The old runtime decoder and its codec have been retired; the canonical pages and registry remain for regeneration and pixel validation. The runtime precaches the packed PNG script, not the canonical atlas. Do not reintroduce the retired loose directory. All animation sheets remain unchanged. See the [architecture reference](../Midir-Companion-Documentation/COMPANION-REFERENCE.md) for regeneration.

## Background rotation scorer

`combat-worker.js` contains the generated canonical rotation scorer; regenerate it with `python tools/build-combat-worker.py` from the project root. Keep the worker/client release handshake synchronized and run parity and route tests. The dedicated worker is loaded only when needed and does not persist evidence. Portable launch retains the synchronous scorer.

## Desktop and mobile installation

`pwa.js` provides an opt-in local desktop migration to the official HTTPS app, using the existing Transfer backup and validated restore in `app.js`. Both portable launchers and the existing manifest identity are retained. Hosted installation is origin-independent; `host-config.js` supplies an optional trusted HTTPS migration destination. An unconfigured portable copy offers manual website entry and backup/restore, not direct handoff. The browser controls native installation, shortcut creation and service-worker refresh; direct Blob transfer is optional and may be blocked. No profile data is placed in a URL or uploaded. The same header control on secure hosted browsers opens a native prompt when supported, or platform-specific instructions. On iPhone/iPad the guide can prepare a full Transfer ZIP with the existing backup writer; the installed app restores through ordinary Settings → Your progress → Backup only if needed. The button is hidden in installed display modes and mobile local-file views. See the [settings guide](../Midir-Companion-Documentation/features/16-SETTINGS-AND-APPLICATION.md).

## Application overview

- The Vault, archived combat reports, Achievement Book, and Rotation Highlights handle evidence-backed combat records. **See Secret Sauce** in Settings reveals the advanced report tools.
- Arcana Simulators, Brí Leith Training, Debuff Academy, and the Overview menu lead to class practice, skill references, equipment/economy tools, and minigames, including Theta Containment, Vertrag Survival Grounds, and Crom Bás Invaders.
- Mobile support includes responsive layouts, supported touch-oriented tools and minigames, and a full-screen imported-report reader. Keyboard-dependent activities remain desktop-focused.
- Import processing and player saves are local to the browser, not uploaded to a static host. Some large imports may still be limited by device memory or browser storage quota.
- Save compatibility and backup-format details are documented in the current reference. Retain original exports and regular full-profile backups.

## Authoritative documentation

For the current rules, architecture, 23 feature guides, and source references, see the [current documentation home](../Midir-Companion-Documentation/README.md). The [historical changelog](../Midir-Companion-Documentation/CHANGELOG.md) is maintained **only there**; older release notes are not a substitute for the current feature descriptions.

**Do not copy any personal profile backups, combat exports, or private reports into a public GitHub repository.**
