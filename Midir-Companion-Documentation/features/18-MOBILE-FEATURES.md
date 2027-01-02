# Mobile Features and Touch Support

**Applies to:** Arcana Companion 0.4.93m.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Shared presentation

- Opening the Achievement Book, choosing a bookmark or prestige chapter, turning pages and selecting details updates only the Book rather than rebuilding the Vault. Closed advanced history panels defer analysis and DOM construction until opened. This avoids repeated work on both desktop and mobile.
- At narrow widths, use a compact header, wrapping navigation, two-column Arcana cards, tighter spacing, and shorter return labels. Decorative header/footer copy is omitted on phones; existing version and language controls remain available in the ordinary header.
- Arcana strategy text follows the tool links in Skill Knowledge. Advanced Vault storage and memory guidance is available in a collapsed-by-default disclosure rather than an always-visible block.
- Theta’s title and currency stack in portrait. Tables and other intentionally scrollable content keep their own scroll containers; no blanket horizontal page clipping is used to conceal overflow.
- Verified default route and selected editor states in Chromium at 320/390/1200px, including actual mobile user agent, local image resources, selected Korean/Spanish larger-text views and advanced Vault. This is not exhaustive physical-device or populated-profile certification.

## Installation and persistence

- Midir Companion can be served over HTTPS (including GitHub Pages) and installed from a compatible mobile browser. Its cached application shell can run offline after the assets have been fetched. The hosted header Install Companion button opens Android’s native prompt when available or a browser-menu guide. On iPhone/iPad it shows browser Share-menu home-screen steps and an optional full Transfer ZIP download in case installed storage is separate. Restore only if progress is missing via ordinary Backup settings. The button is hidden in installed mode and in mobile local-file views. See [installation guide](16-SETTINGS-AND-APPLICATION.md).
- User profiles, detailed reports and achievements live in each browser's local storage / IndexedDB; there is no mobile-to-PC cloud synchronization. Export full-profile backups before clearing storage or changing devices.
- Lightweight rotation analysis reads one recording identity at a time and reuses compact persistent summaries after the first scan. Eligible hosted Vault views and indexed imports now use sequential recording reads. Cold preparation can require multiple passes; portable Vault, legacy recovery and destructive compaction can still hydrate full evidence. Importing large reports can exhaust mobile memory even below the 90 MiB per-file cap. Mobile keeps up to ten active detailed reports by default, with older reports archived. ZIP and identified HTML imports remain viewable when archived; a ZIP is limited to 128 MiB compressed and declared uncompressed total on mobile, and actual memory/quota may be lower. Use smaller bundles on constrained phones.

## Mobile interface and controls

- Responsive Arcana icon tabs preserve touch-sized targets by wrapping on the narrowest screens.
- The Vault no longer duplicates simulator shortcuts in a separate mobile panel. Open tools through Arcana Simulators or the existing menu.
- The dungeon uses a larger movement joystick and smaller camera control, each sized independently within the mobile control dock in portrait and landscape.

- Mobile navigation, preparation calculators, simulations and report viewer use narrower touch-oriented layouts. The report viewer supports full-screen reading and independent chart zoom/navigation.
- Crom Bás Invaders: portrait positions the game above nine skill buttons (left) and joystick (right); landscape positions controls beside the game. Charge skills are hold/release, other unlocked skills are tap. Buttons display cooldowns, the joystick alternation resolves Irusan's power struggle, and compact colored elemental orbs sit by the top-right HUD.
- Subject Theta: four rhythm lanes (Thunder, Thunderblight, Shadow Flare, Twilight Surge), touch-responsive notes and target regions, lane buttons, a separate utility bar, and a charge indicator for Twilight Surge. The desktop keyboard bindings remain supported.
- Rotation Crafter and Rate Isn’t a Lie support touch hotkey assignment and casting; Pig Pursuit uses two simultaneous sticks; EV uses patrol/ability buttons and pinch zoom; AS/AG labs offer touch manipulation. Cutting Chorus is available from the mobile Arcana hub, with separate aiming and per-skill touch triggers. Physical-phone parity requires verification.

## Verification and limits

- Chromium browser tests verify touch controls and UI logic in portrait/landscape. Physical device tests are still needed for responsiveness, multi-touch, browser gesture conflicts, install behavior and frame pacing.
- For any new mobile game controls, audit every context-sensitive mechanic (e.g., Irusan's rapid alternating movement) in addition to ordinary movement and attacks.

## Mobile Rotation Crafter controls

On touchscreens, the hotkey bar is laid out in six columns per row and the Skills drawer opens from the bottom of the screen. Drag a skill tile to a hotkey slot, or tap a skill and then tap a slot. Existing assigned slots can be dragged to move or swap skills, and long-pressed during setup to clear the slot. During an active practice session, tap a populated hotkey to cast; hold and release it for charged skills. Touch inputs use the same cooldown, combo-stage, and charge behavior as keyboard shortcuts. The desktop key layout and drag-and-drop remain available.

**References:** `Companion Files/app.js` (`craftTouchBind`, `craftKeyDown`, `craftKeyUp`, `craftAssign`, `craftMove`); `Companion Files/styles.css` (mobile `.craft-layout` rules). Physical-device gestures still require verification.

## Mobile movement controls

Crom Bás Invaders and Vertrag share a device-local analog/D-pad mode preference. The analog stick has immediate proportional movement with pointer capture; the D-pad supports diagonals from two simultaneous directions. Users can switch modes from each game’s movement panel. Vertrag places the field above potion and movement controls in portrait and between them in landscape; its field supports two-finger pinch zoom. The potion button displays its remaining cooldown. Giant occupation, difficulty selection, and menus remain touch-accessible. The mobile control preference is local to the device and does not change the desktop keyboard bindings. Physical-device validation is still recommended for responsiveness and ergonomics.

Source references: [1] `Companion Files/mobile-movement.js`; [2] `Companion Files/vertrag-survival.js`; [3] `Companion Files/as-chicken-invaders.js`; [4] `Companion Files/styles.css`.

## AS / AG Positioning Labs

Alchemic Sharpshooter and Arsenal Gunner positioning labs have touch-drag interactions for player, targets (free mode) and aim controls. AG distinguishes **Detonation Field** placement with orange dashed circles and an orange button from **Heavy Artillery** targeting with a purple circle/button. The Target Frames challenge uses the same distinction, with fixed targets and touch-friendly Fire/Next controls. Existing geometry and scoring are unchanged.

Source references: [1] `Companion Files/app.js` (`bindPositionEvents`, `bindAgPosition`); [2] `Companion Files/frame-bowling.js` (`bind`, `paint`, `results`); [3] `Companion Files/styles.css`. Verify target selection and finger dragging on physical phones.

## Rate Isn’t a Lie performance

The Harmonic Saint music calculator and the playful performance simulator are both available on mobile. Bard skills can be assigned from the bottom skill drawer using a touch drag or by tapping a skill and then an empty hotkey slot. Assigned skills can be dragged to rearrange; a long press during setup clears a slot. During a running performance, hotkey taps activate the same skill and cooldown logic as desktop keyboard keys, and active cooldowns appear on each button. The hotbar uses six columns per row in mobile layouts. The performance is untimed; Begin/Finish remain available within the activity, and elapsed time does not force a stop. These controls do not change buff-calculator values or in-game rate assumptions.

The mobile hub restriction list retains only the legacy generic keyboard-only drill (`drill`). Rotation Crafter, Subject Theta, Vertrag and the positioning labs are no longer included in that list. Cutting Chorus now opens from its normal mobile Arcana hub entry; physical-phone validation is still pending.

Source references: [1] `Companion Files/app.js` (`musicTouchBind`, `musicBuffFire`, `musicBuffBegin`, `MIDIR_MOBILE_DESKTOP_ONLY`); [2] `Companion Files/styles.css`; [3] `tests/music037_touch_test.py`.

## Pig Pursuit — dual-stick riding

Pig Pursuit provides separate touch sticks beneath the game: **Carrot direction** controls the direction the pig chases, and **Rider balance** applies independent counterbalancing corrections to keep the rider seated. Both can be held simultaneously with separate fingers. Keyboard and mouse controls remain available on desktop. The right stick follows the on-screen correction arrow regardless of heading; release it when centered. Falling ends the ride even with remaining hearts or a shield. The mobile controls reuse the same speed, collision, maze and revised balance rules as desktop.

## EV Tower Range Lab — mobile controls and zoom

EV provides a dedicated two-direction patrol pad beneath the battlefield, plus direct skill buttons with live cooldown readouts for every implemented tower skill. Tower selection is a single tap; double-tap a selected tower then tap a valid destination to move it, or hold and drag it. Shop purchases can be placed using the Inventory **Place on map** button followed by a battlefield tap. Tap the shop, inventory and base controls to open their existing drawers. Desktop scroll-wheel zoom stays centered at the pointer; mobile two-finger pinch zoom anchors around the midpoint of the gesture. The existing zoom buttons and Fit remain available.

Physical-device validation is pending for simultaneous two-stick riding, long-press tower moving, precise map placement, pinch/scroll gesture conflicts and narrow landscape screens. EV’s skill ranges and damage remain experimental.

**References:** `Companion Files/ek-pig-pursuit.js`, `Companion Files/ev-defense.js`, `Companion Files/styles.css`, `Companion Files/app.js`; focused test `tests/mobile038_pig_ev_test.py`.

## Cutting Chorus rhythm controls

The implemented touch input preserves independent aiming and tapping, and the normal mobile Arcana hub route is available: touch-drag the playfield to aim, then activate a individual skill or Cutting Chorus button using another finger at the correct time. No direct tap-to-hit mode is provided because it would bypass the positioning/timing split. Desktop controls are unchanged. [1] `Companion Files/mp-rhythm.js`; [2] `Companion Files/styles.css`.

## Cutting Chorus skill trigger panel

On touch screens, the trigger panel shows Melodic Puppeteer skills and base puppet skills in a shared compact icon bank, with Cutting Chorus on its own row. Each button displays its current **cooldown** state based on the current Rotation Highlights minimum rules; numbered Puppet Acts have a provisional +3s added. Hard mode tracks the last two distinct skill inputs, and aiming and triggering remain separate touches. PC mouse-and-keyboard play is preserved. Source: `Companion Files/mp-rhythm.js`, `Companion Files/styles.css`.

## Compact gameplay controls (current)

- Vertrag keeps giant setup unobstructed by placing the Trial/Endless selector beneath the arena.
- Pig Pursuit uses a one-line touch guide and a visible start button rather than a full-screen mouse/keyboard explanation.
- Bandit Hunt's five-column region fits the available width without board scrolling. Its three responses are icon-only on touch screens (accessible names remain), inside a viewport-bounded encounter dialog; travel buttons open or revisit adjacent regions.
- Cutting Chorus uses a compact, non-scrollable bank of skill icons and cooldowns below its aiming area; the two inputs remain independent.
- EV uses a compact touch onboarding panel with reachable confirmation, and a smaller independently scrollable shop.
- Arsenal Gunner keeps placement mode selectors and primary attack commands above the arena.
- Herb Collection uses an enlarged on-screen sprite with tightly matched clickable bounds.

These are mobile UI changes only; precise usability on different physical-device sizes and browser scaling still requires device testing. See `06`, `09`, `12`, `13`, and `14` feature guides and the current release changelog.

## Imported-report orientation

The full-screen report reader reflows on portrait/landscape device rotation with OS auto-rotate enabled. It listens to window/orientation/visual-viewport and chart-container sizing events, retains its chart zoom without reloading the report, uses dynamic viewport height and safe-area padding, and compresses the toolbar on short landscape displays. The PWA manifest permits both orientations; iOS and Android browsers cannot bypass the user's physical rotation-lock setting. Physical device and installed-PWA verification are still required.

## Responsive book

Portrait pages stack in normal flow within one scroll region; header/footer stay outside it. At 360px or below cards use two columns. Detail selection retains scroll/focus and reveals the detail on portrait. See [release notes](../RELEASE-0.3.23A.md).

Compatible mobile browsers can prepare a disk-backed Transfer ZIP, with a Blob fallback where unavailable. Transfer ZIP restore stages original files and structured records one at a time. Large structured libraries restore into Settings; opening advanced evidence views may still require substantial RAM. Legacy JSON restore remains bounded and eager. Settings provides local storage/performance diagnostics. See the [backup guide](02-ARCHIVES-AND-PROFILE.md).

## Deferred game loading

Independent routes avoid evaluating 16 deferred scripts (nine feature scripts, four shared economy providers and three equipment/rune catalogs). Lightweight Settings startup is available in both modes. Progress views and backup operations load required APIs before use. Localized loading/retry states retain navigation at narrow widths. New route tests cover portrait 390/320px and 844×390 landscape, saved progression and late calculator binding; this is not a full mobile performance audit.

## Responsiveness

Scroll positions are retained in memory for the Vault, Settings, Debuff Academy and rotation reference/detail routes. Targeted updates avoid rebuilding report selection controls.

## Content practice mobile controls and frame pacing

Pizza, Storm Rush and Horse DDR share the analog/D-pad preference, tap targeting and Anchor Rush. Pizza retains live zoom buttons; both Gate 2 modes use a smaller independent camera analog beneath movement. Left/right and diagonals rotate, while near-vertical up/down zooms; a center deadzone and release stop camera input. Camera presets, Z/X, mouse-wheel zoom and right-drag remain available. Landscape layouts put movement and skill controls beside the arena. Simulation advances in fixed steps based on elapsed display time, with a 500 ms catch-up bound, throttled HUD work and no continuous paused canvas redraw. Hidden tabs pause practice; leaving a route releases its inputs and loop. The shared Gate 2 arena and attack artwork are unchanged. Native phone performance is not yet measured.

## Source references

1. Mobile/game controls: [`as-chicken-invaders.js`](../../Companion%20Files/as-chicken-invaders.js), [`styles.css`](../../Companion%20Files/styles.css), [`theta-rhythm.js`](../../Companion%20Files/theta-rhythm.js) and [`theta-rhythm.css`](../../Companion%20Files/theta-rhythm.css).
2. Shared app and viewer: [`app.js`](../../Companion%20Files/app.js), [`pwa.js`](../../Companion%20Files/pwa.js) and [`service-worker.js`](../../service-worker.js).
3. Focused mobile gameplay check: [`release033_gameplay.py`](../../tests/release033_gameplay.py).
4. Achievement Book geometry: [book0323a_layout_test.py](../../tests/book0323a_layout_test.py).
5. [Deferred-loading mobile regression](../../tests/lazy0333_browser_test.py).
6. [Expanded deferred route regression](../../tests/lazy0334_routes_browser_test.py).
