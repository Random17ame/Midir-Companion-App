# 0.3.23 — Lossless icon packaging (2026-12-08)

- Consolidate 1,085 static skill and condition images into six lossless padded RGBA sheets. Each original rectangle retains every RGBA pixel and its native size. Render each as a standalone PNG data URL so adjacent cells cannot bleed into it at any CSS scale. All animation sheets, game/environment art, PWA icons and other assets remain unchanged.
- Classic scripts and offline precache support the atlas without an external dependency or network asset request; the compression codec is bundled pako 1.0.11 with its license. No profile, scoring, achievement, gameplay or schema changes.
- Replace the complete extracted tree or explicitly remove the old `Companion Files/assets/icons/` directory after copying the new version into an existing repository. Do not remove the root `icons/` directory. For future art changes, use the reversible packer workflow in the [architecture reference](COMPANION-REFERENCE.md).
- See [verification](VERIFICATION.md) for executed checks and limits. Actual Windows extraction time and deployed offline refresh are not benchmarked.
