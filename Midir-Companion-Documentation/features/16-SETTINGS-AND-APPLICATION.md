# Settings, navigation and mobile app

**Applies to:** Arcana Companion 0.4.93m.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Application shell

- Launch locally through `Arcana Companion.html` (existing portable users keep their original `Midir Companion.html` path) or host `index.html` over HTTPS. Ordinary branding and the install manifest use Arcana Companion; advanced mode retains the Midir integration header. Navigation provides the Vault, Arcana Simulators, Debuff Academy and an Overview menu for other tools.
- **See Secret Sauce** in Settings reveals extended import/analysis features while leaving basic Vault and Achievement Book access intact. With the option disabled, the mobile welcome card and basic achievements do not advertise imports, report archive limits or hidden report-only awards.

## UI and localization

- The version badge reads **Offline Companion 0.4.92d** (localized in Korean and Spanish). Offline describes the application, not an edition or connection status; the version has no Draft suffix.

- Shared desktop/mobile visual palette with responsive layouts, menu controls and adjustable accessibility preferences including independent background and accent palettes, text size, reduced motion and tooltip timing.
- **Appearance** provides 14 independently selectable accent colors and 14 main/background themes. Colors apply across the shell, panels, navigation, menus, forms, dialogs, equipment and simulator UI, including the Achievement Book and Trophy Case. Artwork, achievement rarity and meaningful combat/status colors remain distinct. Preferences are saved with the profile.
- **Appearance → Rune orientation** switches all Ogham stone artwork between Horizontal (game) and Vertical (traditional). The saved preference rotates the same images counterclockwise without changing the inventory or equipment. Old profiles default to horizontal.
- English, Korean and Spanish selection are available; some standalone activity translations may remain partial.

## Installation and desktop migration

- Open the extracted launcher on desktop and select **Install Companion** in the header. The portable migration variant is hidden on mobile local-file views and installed display modes. The same header control on secure hosted browsers offers installation without portable migration.
- Select **Prepare Transfer backup**, download the generated ZIP, then **Open website & transfer profile**. The publisher-configured HTTPS app opens in a separate browser window/tab. Restore the received profile or select the saved ZIP if direct transfer is unavailable. You can also install without transferring. Without a configured host, enter a trusted HTTPS address and manually restore the downloaded backup; no direct transfer is sent to a user-entered address.
- The migration intentionally offers a full Transfer backup even with Secret Sauce off, without revealing advanced tools in the regular Backup dialog. The usual restore confirmation and Secret Sauce visibility rule still apply. Previously compacted original reports are not recreated.
- The browser controls the install prompt and shortcut creation. If no prompt is available, use Chrome/Edge's install icon or menu. Install and restore normally use the same hosted origin/browser profile on desktop/Android; verify progress before retiring portable files. The original local profile stays untouched. Updates follow the existing hosted service worker, not GitHub Release downloads.
- The optional handoff uses an in-memory Blob, exact destination origin, opener identity and a random handshake token; no profile data appears in the URL or is sent to a server. Browser isolation or popup blocking may require manual restore. An internet connection is needed for initial installation.

## Hosted desktop and mobile installation

- The header **Install Companion** button is visible in ordinary secure browser tabs. On desktop and Android, if the browser supplies a native install prompt, clicking opens that prompt directly. If unavailable, cancelled or failed, use the contextual browser-menu guide. A prompt arriving while the guide is open enables its Install app button.
- iPhone/iPad users (including touch-enabled desktop-style iPad user agents) see browser Share-menu instructions: Share → Add to Home Screen, enable Open as Web App if offered, then Add. The browser and OS control installation; Companion cannot silently create a shortcut.
- On iPhone/iPad, optionally prepare and download a full Transfer ZIP before installing, even with Secret Sauce off. Open the installed app and check progress; use Settings → Your progress → Backup to restore the ZIP only if needed. Keep the original browser profile and downloaded ZIP. Storage may be separate; direct cross-app restore is not assumed. Desktop/Android normally share the browser profile and do not require a migration backup.
- In installed display mode (including iOS standalone), or after an installation event in the current page, the header button is hidden. An ordinary browser tab cannot reliably detect a PWA installed elsewhere. No extra mobile welcome-card install button remains. The manifest identity, profile keys and offline update mechanism are preserved; the public manifest name is Arcana Companion.

## Mobile and offline behavior

- A PWA manifest and service worker enable home-screen installation and app-shell offline loading after first fetch/caching from HTTPS. The static skill/condition icon atlas is retained as build-time source. The shell precaches pre-encoded native-size PNGs in a grouped script; no runtime atlas inflation or PNG encoding is needed. A content-keyed artwork cache is reused when asset bytes are unchanged. Other assets requested later may require a prior online visit before offline availability. See [architecture](../COMPANION-REFERENCE.md#static-icon-atlas).
- Indexed profiles open without hydrating saved session evidence for independent routes, including Settings and Debuff Academy. Advanced Vault and historical achievement evaluation require complete evidence. Simulator reference, Rotation Crafter and Rotation Highlights can use persisted compact summaries and bounded recording-group reads. Advanced users can select **Release loaded recording data** under Storage & Performance; saved files, achievements and profile indexes are untouched. Details reload when required; disabling advanced mode also releases them. Startup diagnostics measure the current route and mode, not an equivalent workload across both modes.
- **Storage & Performance** offers **Start in lightweight Settings** in both modes. It skips the Vault on launch and loads feature modules only when requested. Advanced **Saved recordings** remains a separate collapsible read-only recording browser, including individual skill inspection and the original full-screen report reader. Large advanced Transfer restores enable the startup preference automatically; ordinary mode never shows the recording browser. Eligible indexed Vault and scoring routes use bounded reads; legacy recovery and some destructive archive operations still hydrate full evidence.
- Interactive rotation analysis can show a localized calculating status while a local worker processes one requested recording group at a time (or uses the established full-evidence fallback). Navigation cancels obsolete work; unsupported workers fall back to local processing. See [Rotation Highlights](03-ROTATION-HIGHLIGHTS.md).
- The full-screen mobile HTML report reader includes scatter navigation, display zoom and fit. Browser storage belongs to the origin and does not sync between devices.

## Data safety

- Settings → Your progress → Backup opens a single dialog with a JSON/ZIP restore picker, progress feedback and a direct Download prepared backup retry link. With Secret Sauce off, only **Export** (Standard JSON) appears, with progress-only help; report importing is disabled. With Secret Sauce on, Standard and Transfer are shown, and Transfer is recommended for moving devices. Compatible browsers also show Save Transfer directly; the regular Transfer action and installation/migration preparation prefer temporary disk-backed storage and fall back to the Blob path. Direct migration handoff above 384 MiB is not offered; use the downloaded ZIP manually. Restore preparation can be cancelled before the atomic database replacement phase. Restore remains available in both modes and never enables Secret Sauce when it was off.
- Settings → Storage & Performance reports local first-interface and startup-data timings, browser usage/quota estimates, persistent-storage status, and native direct-save availability. Request persistent storage or explicitly clear abandoned temporary backup data older than seven days; this is not a profile reset. Measurements are local, advisory and not a device benchmark.
- Export backups and retain raw reports before clearing site data or changing origin. Static HTTPS hosting does not store personal report data.

## Mobile training interfaces

- Crom Bás Invaders has dedicated skill buttons, a joystick, live touch-button cooldown labels, joystick-controlled Irusan struggle, and small color-coded elemental gauges. Portrait keeps the arena above the controls; landscape keeps buttons alongside it.
- Subject Theta has touch-triggerable rhythm bubbles and timing targets, four combat lanes, separate utility controls and a Twilight Surge charge indicator. Keyboard bindings are retained.
- Physical mobile/PWA ergonomics, orientation handling and storage permissions require device verification; browser tests are not a substitute for gameplay.

## Deferred feature initialization

The shared loader evaluates 16 scripts on demand: nine feature scripts (Theta, Vertrag, Tower Range Lab, Crom Bás Invaders, Pig Pursuit, Bandit Hunt, Cutting Chorus, Frame Bowling and the Litany calculator), four shared economy providers, and three data catalogs. Settings and Debuff Academy do not need them; feature routes request their dependencies, the Vault loads saved-progression providers only, and backup/restore preflight the complete 16-script set. Bandit Hunt also loads Crom for shared rewards; Frame Bowling is shared by both positioning labs. Late-loaded Litany registers its application handlers once. The reforge, Erg, herb and Special Upgrade providers load together before reward-bearing gameplay routes; saved progression also triggers their preflight for live local award evaluation. Ogham state normalization remains eager to preserve inventory initialization and reference navigation. The reforge table, Echostone talent map and Ogham effect catalog are deferred until a relevant equipment/rune route, Vault, backup/restore or saved-progress award evaluation requires them. The normalized reforge pool is created on demand and released outside the simulator; raw loaded catalogs remain available until reload. The offline shell still caches the scripts. A localized loading state offers Settings and a failed load offers Retry; concurrent loads share one request and obsolete navigation does not replace the current view. Loaded scripts stay available until reload. A safe independent route automatically releases revision-identified detailed reports; active backup/import/archive operations and unversioned legacy evidence retain their existing safeguards. This is evaluation deferral, not removal of offline cache files.

Eligible hosted indexed Vault profiles can prepare their view without bulk hydration. Legacy scope recovery, destructive archive operations and portable Vault views can still use the full-evidence fallback.

## Achievement notification preferences

Five non-Secret prestige switches save immediately and control notification presentation only; Secret cannot be disabled individually. The restore celebration switch defaults on and can suppress the entire welcome-back parade. Incoming backups do not overwrite the receiving device’s notification preferences. Reduced motion disables ceremonial animations while retaining static decoration and confirmation.

Online shell downloads remain usable if caching a successful response fails (for example, because of quota); offline use still requires previously cached resources.

After a quiet period on the Arcana menu, supported browsers may initialize one visible feature's missing scripts using hover/focus intent, current-session route history or existing saved visit history. The quiet period is 2.5 seconds for fine pointers and 4.5 seconds for coarse pointers; require an idle callback with at least 8 ms available. At most eight modules start per menu visit, one at a time, at low request priority; foreground requests share/promote the in-flight script. No eager sweep on startup, no prediction without a visited or intended destination, no new report reads or calculations requested by the warmer, and no full-profile write for prediction. Speculatively ready providers do not by themselves trigger the Vault's saved-progress preflight. Hidden tabs, save-data, known memory of 2 GiB or less, 2G connections and unsupported idle APIs skip warming; busy operations and dialogs defer it. Leaving the menu cancels queued work. An already-started script may finish; a failed speculative request stops warming for that visit, with normal foreground retry retained.

Deferred feature initialization reports the actual number of ready modules using a progress bar, with Settings and Arcana Simulators navigation. The feature itself cannot safely render until its required scripts are ready.

## Responsiveness

The installed application serves the version-consistent cached shell first. New shells install separately and activate after previous clients close. The update-ready message asks users to close all Companion tabs/windows and reopen. Ordinary navigation avoids a full profile save; actual preference and progression changes retain existing save paths.

Loading and feature-retry placeholders identify the active destination (including named simulations), using the current language. Existing asynchronous navigation guards and progress controls remain unchanged.

## Patch notes

A muted Patch Notes button below Settings opens the offline history of published GitHub releases. A one-time three-second update notice links to this page; ordinary launches do not repeat it. Notes load on demand, while their asset is cached for offline use.

## Source references

1. Application state, settings and mobile reader: [`app.js`](../../Companion%20Files/app.js), [`styles.css`](../../Companion%20Files/styles.css).
2. PWA: [`pwa.js`](../../Companion%20Files/pwa.js).
3. Application launcher: [`../index.html`](../../Companion%20Files/../index.html).
4. [`Companion Files/as-chicken-invaders.js`](../../Companion%20Files/as-chicken-invaders.js) and [`Companion Files/styles.css`](../../Companion%20Files/styles.css).
5. [`Companion Files/theta-rhythm.js`](../../Companion%20Files/theta-rhythm.js) and [`Companion Files/theta-rhythm.css`](../../Companion%20Files/theta-rhythm.css).
6. [`tests/release033_gameplay.py`](../../tests/release033_gameplay.py).
7. [Packed PNG resolver](../../Companion%20Files/icon-packed.js), [offline cache](../../service-worker.js).
8. [Lightweight recording browser](../../tests/storage0330_library_test.js), [responsive fixture](../../tests/recording0330_library_browser_test.py), [full injected app](../../tests/recording0330_app_browser_test.py).
9. [Feature loader](../../Companion%20Files/lazy-features.js), [mobile deferred-loading regression](../../tests/lazy0333_browser_test.py).
10. [Patch Notes](../../Companion%20Files/patch-notes.js), [release history collector](../../tools/github-release-history.py).
