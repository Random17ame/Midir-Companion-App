# Settings, navigation and mobile app

**Applies to:** Midir Companion 0.3.23c.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Application shell

- Launch locally through `Midir Companion.html` or host `index.html` over HTTPS. Navigation provides the Vault, Arcana Simulators, Debuff Academy and an Overview menu for other tools.
- **See Secret Sauce** in Settings reveals extended import/analysis features while leaving basic Vault and Achievement Book access intact. With the option disabled, the mobile welcome card and basic achievements do not advertise imports, report archive limits or hidden report-only awards.

## UI and localization

- The version badge reads **Offline Companion 0.3.23c** (localized in Korean and Spanish). Offline describes the application, not an edition or connection status; the version has no Draft suffix.

- Shared desktop/mobile visual palette with responsive layouts, menu controls and adjustable accessibility preferences including accent, text size, reduced motion and tooltip timing.
- **Appearance → Rune orientation** switches all Ogham stone artwork between Horizontal (game) and Vertical (traditional). The saved preference rotates the same images counterclockwise without changing the inventory or equipment. Old profiles default to horizontal.
- English, Korean and Spanish selection are available; some standalone activity translations may remain partial.

## Installation and desktop migration

- Open the extracted `Midir Companion.html` on desktop and select **Install Companion** in the header. The portable migration variant is hidden on mobile local-file views and installed display modes. The same header control on secure hosted browsers offers installation without portable migration.
- Select **Prepare Transfer backup**, download the generated ZIP, then **Open website & transfer profile**. The official Pages app opens in a separate browser window/tab. Restore the received profile or select the saved ZIP if direct transfer is unavailable. You can also install without transferring.
- The migration intentionally offers a full Transfer backup even with Secret Sauce off, without revealing advanced tools in the regular Backup dialog. The usual restore confirmation and Secret Sauce visibility rule still apply. Previously compacted original reports are not recreated.
- The browser controls the install prompt and shortcut creation. If no prompt is available, use Chrome/Edge's install icon or menu. Install and restore normally use the same hosted origin/browser profile on desktop/Android; verify progress before retiring portable files. The original local profile stays untouched. Updates follow the existing hosted service worker, not GitHub Release downloads.
- The optional handoff uses an in-memory Blob, exact destination origin, opener identity and a random handshake token; no profile data appears in the URL or is sent to a server. Browser isolation or popup blocking may require manual restore. An internet connection is needed for initial installation.

## Hosted desktop and mobile installation

- The header **Install Companion** button is visible in ordinary secure browser tabs. On desktop and Android, if the browser supplies a native install prompt, clicking opens that prompt directly. If unavailable, cancelled or failed, use the contextual browser-menu guide. A prompt arriving while the guide is open enables its Install app button.
- iPhone/iPad users (including touch-enabled desktop-style iPad user agents) see browser Share-menu instructions: Share → Add to Home Screen, enable Open as Web App if offered, then Add. The browser and OS control installation; Companion cannot silently create a shortcut.
- On iPhone/iPad, optionally prepare and download a full Transfer ZIP before installing, even with Secret Sauce off. Open the installed app and check progress; use Settings → Your progress → Backup to restore the ZIP only if needed. Keep the original browser profile and downloaded ZIP. Storage may be separate; direct cross-app restore is not assumed. Desktop/Android normally share the browser profile and do not require a migration backup.
- In installed display mode (including iOS standalone), or after an installation event in the current page, the header button is hidden. An ordinary browser tab cannot reliably detect a PWA installed elsewhere. No extra mobile welcome-card install button remains. The existing manifest, profile keys and offline update mechanism are unchanged.

## Mobile and offline behavior

- A PWA manifest and service worker enable home-screen installation and app-shell offline loading after first fetch/caching from HTTPS. The static skill/condition icon atlas is precached with the shell and reconstructs independent native-size PNG data URLs locally. Other assets requested later may require a prior online visit before offline availability. See [architecture](../COMPANION-REFERENCE.md#static-icon-atlas).
- The full-screen mobile HTML report reader includes scatter navigation, display zoom and fit. Browser storage belongs to the origin and does not sync between devices.

## Data safety

- Settings → Your progress → Backup opens a single dialog with a JSON/ZIP restore picker, progress feedback and a direct Download prepared backup retry link. With Secret Sauce off, only **Export** (Standard JSON) appears, with progress-only help; report importing is disabled. With Secret Sauce on, Standard and Transfer are shown, and Transfer is recommended for moving devices. Restore remains available in both modes and never enables Secret Sauce when it was off.
- Export backups and retain raw reports before clearing site data or changing origin. Static GitHub Pages hosting does not store personal report data.

## Mobile training interfaces

- Crom Bás Invaders has dedicated skill buttons, a joystick, live touch-button cooldown labels, joystick-controlled Irusan struggle, and small color-coded elemental gauges. Portrait keeps the arena above the controls; landscape keeps buttons alongside it.
- Subject Theta has touch-triggerable rhythm bubbles and timing targets, four combat lanes, separate utility controls and a Twilight Surge charge indicator. Keyboard bindings are retained.
- Physical mobile/PWA ergonomics, orientation handling and storage permissions require device verification; browser tests are not a substitute for gameplay.

## Source references

1. Application state, settings and mobile reader: [`app.js`](../../Companion%20Files/app.js), [`styles.css`](../../Companion%20Files/styles.css).
2. PWA: [`pwa.js`](../../Companion%20Files/pwa.js).
3. Application launcher: [`../index.html`](../../Companion%20Files/../index.html).
4. [`Companion Files/as-chicken-invaders.js`](../../Companion%20Files/as-chicken-invaders.js) and [`Companion Files/styles.css`](../../Companion%20Files/styles.css).
5. [`Companion Files/theta-rhythm.js`](../../Companion%20Files/theta-rhythm.js) and [`Companion Files/theta-rhythm.css`](../../Companion%20Files/theta-rhythm.css).
6. [`tests/release033_gameplay.py`](../../tests/release033_gameplay.py).
7. [Atlas resolver](../../Companion%20Files/icon-atlas.js), [offline cache](../../service-worker.js).
