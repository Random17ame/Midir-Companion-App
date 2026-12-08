# Midir Companion 0.3.17 — Ogham Color Tags and Orientation

**Baseline:** 0.3.16g Final (December 8, 2026). New organizational and appearance features increment the numeric patch version; no gameplay changes.

## Current behavior

1. **Arcana color tags.** Add/Edit supports an optional tag from all ten Arcana or No tag. The small marker is separate from the grade-colored frame, and tags are shared across inventory views. Tagged instances can be searched by Arcana name/ID and sorted by Arcana name with untagged entries last; visual groups remain intact. The tag does not restrict equipment, change effects or influence rerolls. Updating a saved simulated Rune retains its tag; new copies start untagged.
2. **Global orientation.** Settings → Appearance → Rune orientation offers Horizontal (game) and Vertical (traditional). The latter rotates the stone 90° counterclockwise, giving a consistent bottom-to-top stem. No mirroring, stretching or rotation of interface text/frames. All Rune views use the same centered transparent source files.
3. **Artwork cleanup.** Remove ten retired provisional PNGs (75,779 bytes uncompressed). Retain 26 screenshot-derived 80×80 RGBA images, with no duplicated vertical sprites. Historical release references remain in historical documents only. Idad retains its older crop.
4. **Persistence and localization.** Optional stable tag IDs and orientation are additive fields in the existing profile and backups. Legacy profiles default to untagged/horizontal. New labels are available in EN/KO/ES. Both offline cache namespaces have been refreshed.

## Documentation maintenance

Updated all 23 living feature guides, the root and documentation indexes, persistence reference, localization, changelog and verification ledger. Resolved two pre-existing relative links in the supplied Midir 51 specification to the explicitly labeled 49.a references already bundled; no upstream evidence rules changed. Historical release records remain version-specific.

## Verification

See [VERIFICATION.md](VERIFICATION.md) for this release's executed tests and limitations. [Ogham guide](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md) contains the palette, interaction instructions and orientation behavior; [Settings guide](features/16-SETTINGS-AND-APPLICATION.md) documents the preference.

## Numbered source references

[1] `Companion Files/ogham-runes.js` — tags, search, sorting and saved state.
[2] `Companion Files/styles.css` — marker and centered rotation.
[3] `Companion Files/app.js` — saved orientation preference.
[4] `Companion Files/i18n.js` — Settings translations.
[5] `Companion Files/assets/ogham/game-reference/` — only bundled Ogham stone art.
[6] `service-worker.js` — versioned offline assets.
[7] `tests/ogham0317_tags_orientation_browser_test.py` — browser regression.
[8] `tests/ogham0316g_art_assets_test.py` — active files, dimensions and precache validation.
[9] `tests/0316e_midir51_backup_browser_test.py` — backup/restore regression.
