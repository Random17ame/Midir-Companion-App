# Arcana Companion 0.4.49a

An independent, offline-capable Mabinogi training companion, with Arcana practice, minigames, equipment simulators, calculators and an Achievement Book. AI was used in developing the application.

## Launch

- **Desktop:** Extract the entire package and open `Arcana Companion.html` in Chrome or Edge. Existing portable users should continue opening `Midir Companion.html` at their original path to preserve file-origin storage; both launchers display the same current application. Keep `Companion Files/` beside the launcher.
- **Web and mobile:** Open the publisher-provided HTTPS application URL and select **Install Companion**, or use the browser installation menu. iPhone/iPad use Share → Add to Home Screen. Initial caching requires a connection. Wait for **Offline ready** before disconnecting; click that status to check for updates and verify offline files. When Updates Available appears, click it to download the release and confirm restart. Close any other Companion tabs or app windows before applying an update. Browser storage removal can still invalidate the installed cache. The current distribution has no hardcoded hosting account; see [deployment setup](Midir-Companion-Documentation/CLOUDFLARE-DEPLOYMENT.md).
- **Updating an existing repository:** Replace the complete application tree. If copying over an older release, remove the obsolete `Companion Files/assets/icons/` directory only; keep the root `icons/` installation assets.

## Data and privacy

Ordinary progress and profiles are local to your browser. Optional online Weekly Quests synchronize only weekly achievement counts by reported username; the rest of the app remains local. Use Settings → Your progress → Backup regularly, especially before clearing storage or moving devices. Different browser origins and devices have separate storage. Never commit personal data or backups to the public repository.

Companion does not capture live gameplay or authenticate Mabinogi accounts. Training damage, simulated economy rates and provisional calculator models are not verified live-game calculations.

## Documentation

- [Documentation home](Midir-Companion-Documentation/README.md)
- [Current features — all 23 guides](Midir-Companion-Documentation/CURRENT-FEATURES.md)
- [Current release notes](Midir-Companion-Documentation/RELEASE-0.4.49a.md)
- [Historical changelog](Midir-Companion-Documentation/CHANGELOG.md)
- [Design and testing principles](Midir-Companion-Documentation/DESIGN-AND-TESTING-PRINCIPLES.md)
- [Verification record and limits](Midir-Companion-Documentation/VERIFICATION.md)

Application code and art are in `Companion Files/`; development tests are in `tests/`.
