# Midir Companion — Application Files (0.3.23c)

This directory contains the scripts, CSS, icons, sprites, and other assets used by Midir Companion. The app is launched through `../index.html` for HTTPS hosting or `../Midir Companion.html` for local desktop use. Keep its directory name and asset structure unchanged.

**Application version:** 0.3.23c. New features increment the numeric patch version and reset the letter (0.3.23c → 0.3.24); minor adjustments, fixes and visual changes increment the letter (0.3.23c → 0.3.23d). Historical release and test identifiers remain stable.

## Packed static icons

`icon-atlas-data.js` contains six lossless compressed RGBA sheets, the rectangle map, and source pixel hashes. `icon-atlas.js` resolves logical `assets/icons/...` IDs to independent native-size PNG data URLs. `icon-atlas-zlib.js` is the bundled MIT-licensed pako 1.0.11 codec (license in `icon-atlas-zlib-LICENSE.txt`), used only for trusted bundled icon data. `icon-registry.json` retains logical IDs rather than paths to individual files. Do not reintroduce the retired loose directory. All animation and other art stays in its original format. See the [architecture reference](../Midir-Companion-Documentation/COMPANION-REFERENCE.md) for regeneration.

## Desktop and mobile installation

`pwa.js` provides an opt-in local desktop migration to the official HTTPS app, using the existing Transfer backup and validated restore in `app.js`. The portable entry point and manifest identity are unchanged. The browser controls native installation, shortcut creation and service-worker refresh; direct Blob transfer is optional and may be blocked. No profile data is placed in a URL or uploaded. The same header control on secure hosted browsers opens a native prompt when supported, or platform-specific instructions. On iPhone/iPad the guide can prepare a full Transfer ZIP with the existing backup writer; the installed app restores through ordinary Settings → Your progress → Backup only if needed. The button is hidden in installed display modes and mobile local-file views. See the [settings guide](../Midir-Companion-Documentation/features/16-SETTINGS-AND-APPLICATION.md).

## Application overview

- The Vault, archived combat reports, Achievement Book, and Rotation Highlights handle evidence-backed combat records. **See Secret Sauce** in Settings reveals the advanced report tools.
- Arcana Simulators, Debuff Academy, and the Overview menu lead to class practice, skill references, equipment/economy tools, and minigames, including Theta Containment, Vertrag Survival Grounds, and Crom Bás Invaders.
- Mobile support includes responsive layouts, supported touch-oriented tools and minigames, and a full-screen imported-report reader. Keyboard-dependent activities remain desktop-focused.
- Import processing and player saves are local to the browser, not uploaded to GitHub Pages. Some large imports may still be limited by device memory or browser storage quota.
- Save compatibility and backup-format details are documented in the current reference. Retain original exports and regular full-profile backups.

## Authoritative documentation

For the current rules, architecture, 23 feature guides, and source references, see the [current documentation home](../Midir-Companion-Documentation/README.md). The [historical changelog](../Midir-Companion-Documentation/CHANGELOG.md) is maintained **only there**; older release notes are not a substitute for the current feature descriptions.

**Do not copy any personal profile backups, combat exports, or private reports into a public GitHub repository.**
