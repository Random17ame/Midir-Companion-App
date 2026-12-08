# 0.3.19a — Contextual desktop and mobile installation

December 8, 2026 · cumulative Draft release. Refinement of 0.3.19, not a new profile schema.

- The single Install Companion header control now appears in ordinary secure desktop and mobile browser tabs. The portable desktop `file:` view retains the existing migration dialog; mobile local-file views and installed display modes hide the control.
- Chromium-based browsers that expose `beforeinstallprompt` receive the native prompt on user action. If unavailable, dismissed or failed, the dialog offers browser-menu guidance. A later available prompt can be used from the dialog. The current page hides the control on `appinstalled`; browsers do not universally expose whether a separate PWA installation already exists.
- iPhone and iPad (including touch-capable iPad desktop user agents) receive browser Share → Add to Home Screen → Open as Web App (if offered) → Add instructions. The web app cannot open this native installation menu programmatically. An optional full Transfer ZIP can be prepared and downloaded even with advanced controls hidden; if installed progress is missing, restore through the ordinary validated Backup picker. Retain original profile and backup until verified. No cloud transfer or automatic overwrite.
- Removed the redundant mobile-only installation slot. Existing desktop portable migration, manifest identity, entry point, offline asset paths, combat scoring, persistence keys and normal backup controls are retained. English, Korean and Spanish copy and both cache namespaces updated.

## Verification

See [verification ledger](VERIFICATION.md) for fresh test outcomes and limitations, [settings guide](features/16-SETTINGS-AND-APPLICATION.md) and [mobile guide](features/18-MOBILE-FEATURES.md) for current behavior. Deploy this release to the official Pages site before testing actual installation. Native prompts, installed display modes, origins and storage are simulated in the browser regression; physical devices, OS shortcut creation and hosted service-worker updates remain unverified.
