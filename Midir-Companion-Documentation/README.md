# Midir Companion 0.3.23 — Documentation

This is the **current-state** documentation for the Midir Companion 0.3.23 application, maintained as a description of the current application behavior.

This documentation folder is part of the GitHub repository, alongside the application files and root `README.md`. Feature guides document current behavior; release notes and the historical changelog remain inside this folder.

## Start here

- [Ogham Rune Inventory and EV Reroll Simulator](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md)
- [Ogham effect levels](features/23-OGHAM-EFFECT-LEVELS.md)
- [Current feature map — all 23 feature guides](CURRENT-FEATURES.md)
- [Architecture, import and save reference](COMPANION-REFERENCE.md)
- [Design and verification principles](DESIGN-AND-TESTING-PRINCIPLES.md)
- [Current verification limits](VERIFICATION.md)
- [Rotation Highlights cooldown and skill-shape inventory](ROTATION-SKILL-RULES-INVENTORY.md)
- [Historical changelog](CHANGELOG.md)

## Current release: 0.3.23

**Asset packaging:** static skill and condition icons now use six lossless packed sheets. Existing icon sizes, layout and animation assets are unchanged. [Release](RELEASE-0.3.23.md).

**Music extension evidence refinement:** full-session marker recognition and compact archive retention. [Release](RELEASE-0.3.22D.md) · [Achievement guide](features/11-ACHIEVEMENTS-AND-RECORDS.md).

**Installation:** The extracted desktop app offers guided Transfer backup and optional local handoff to the official hosted PWA. Hosted desktop and Android browsers offer native installation or browser-menu guidance; iPhone/iPad show browser Share-menu home-screen instructions and an optional full Transfer backup. Installed display modes hide the control; browser approval is required. [Settings guide](features/16-SETTINGS-AND-APPLICATION.md).

**Burst highlights:** Both comparison export formats contribute 10/30/60s personal highlights when those durations are supplied; legacy exports remain limited to 10/30s. Time Shift expiration allows new candidates immediately, subject to existing cooldown rules. [Release](RELEASE-0.3.18.md).

**Bachram Boost reset boundaries:** Condition 428 resets cooldown history once at onset. Cooldown-aware windows may start or end there but cannot cross it; Time Shift 487 still excludes overlapping windows. [Release](RELEASE-0.3.17C.md).

**Time Shift evidence:** Cooldown-aware Rotation Highlights exclude windows overlapping player condition 487; explicit skill 58005 uses the existing override safeguard when no corresponding positive-duration interval is known. Older compact winners are labeled as not checked. [Release](RELEASE-0.3.17A.md).

**Ogham organization and appearance:** Optional Arcana color tags for each tracked or simulated Rune, searchable and sortable without changing grade or group. Settings selects horizontal or traditional vertical artwork. Removed ten obsolete placeholder PNGs. [Release](RELEASE-0.3.17.md).

**Ogham artwork:** All 26 active stones are screenshot-derived, centered and size-normalized, including the final Cert, Luis and Sail references. [Release](RELEASE-0.3.16G.md).

**Midir 51 compatibility:** Recognize selected-player reports, retain original names and viewer masking, and guard full-party achievements and debuff attribution. [Release](RELEASE-0.3.16E.md).

**Ogham asset cleanup:** Remove lock/icon remnants from the screenshot-based bundled Ogham rune images so the used assets are clean standalone stone art. [Release](RELEASE-0.3.16D.md).

**Portable profile backups:** One Backup dialog with Export (Standard JSON) and Restore in ordinary mode; Standard and Transfer ZIP when Secret Sauce is enabled. Restoring while Secret Sauce is off keeps advanced controls hidden. [Release](RELEASE-0.3.16A.md).

**Navigation polish:** The Ogham Rune Inventory shortcut uses its localized title without a prefixed glyph. [Release](RELEASE-0.3.15B.md).

**Visual polish:** SG editor chrome, rounded Enduring Melody displays with retained hundredths, cohesive Rune controls, and seven corrected fleeing-bandit sprites. [Release](RELEASE-0.3.15A.md).

**Bandit Hunt:** Connected 5×5 regions, persistent cleared and stolen locations, responsive encounter controls and net hunt-loot losses. [Chase guide](features/13-POSITIONING-AND-CHASE.md) · [release](RELEASE-0.3.15.md).

**Presentation refinement:** Compact shared mobile chrome and tool navigation, strategy guidance below available pages, expandable advanced Vault storage guidance, and Theta portrait overflow fix. [Mobile guide](features/18-MOBILE-FEATURES.md) · [release](RELEASE-0.3.14A.md).

**Sacred Guardian:** Echostone baseline inference, Confirm/Apply/Reset and three-color recommendations with reserved slots; conservative stat-cap-aware preparation advice with observed primary stats; direct Enduring Melody values or live Music Buff Calculator results with round-trip navigation; no separate title or fine-tuning panels; persona cooldown override. [Oath guide](features/08-SACRED-GUARDIAN-OATH.md) · [release](RELEASE-0.3.14.md).

**Native session ZIP importing:** Midir 49.a universal HTML bundles, legacy HTML ZIPs, offline integrity checks, stable recording identity, original interactive HTML retention, and consolidated results. [Vault guide](features/01-VAULT-AND-IMPORTS.md) · [release](RELEASE-0.3.13.md).

**Rune simulator (cumulative):** Bordered result cards, icon-only locks, gold high rolls, centered local stone art and a prominent Reforge item panel.  One EV Item Type selector, automatically rolled (read-only) effect lines, Gold-only zero-lock pricing, the **same live Storage Chest** as ordinary Reforges, and per-rune reroll/spending ledgers with confirmation-based Disassemble refunds. The catalog importer is no longer visible in player UI. [Ogham guide](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md); [release](RELEASE-0.3.12R.md).

**Ogham inventory and comparisons:** Desktop inventories sit beside the equipped board; mobile stacks them below. The Set B chooser appears inline beneath the comparison rows, and equipped sockets omit the redundant inner frame. Awakening Level now supports **0–50** per Arcana, with the same five socket unlocks at 1/5/10/15/20 and no additional bonus above 20. Two distinct visible collections for tracked and simulated runes; both can equip into the current Arcana's five sockets. Persistent favorite, group, manual order, multiple sorts and effect-aware searches keep nonmatches visible. Equipped Effects displays combined attribute totals. Compare Sets always uses the live equipped loadout as Set A and initializes Set B from A; B can share rune IDs, change slots and show numeric/synergy differences without applying equipment. [Current Ogham guide](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md); [release details](RELEASE-0.3.12K.md).

**Shared herb artwork:** The same eight gathering sprites appear in the Storage Chest and Rune cost, spending and refund displays. White Herb is static (`white.png`); Golden Herb is animated (`golden.gif`). See [Herb Collection](features/14-HERB-COLLECTION.md).

**Ogham rune selection:** Add Rune opens a 26-word visual gallery rather than a dropdown. All 26 words use centered, screenshot-derived stone PNGs with their in-game markings. The unused provisional PNGs have been removed. Selecting a tile opens grade/effect editing, and Save is required to add the rune; Cancel leaves inventory intact. See [0.3.12i release notes](RELEASE-0.3.12I.md).

**Ogham UI and effects:** A game-inspired five-socket pentagon and visual rune tiles support desktop drag-and-drop or tap-to-equip. On occupied sockets, the first tap shows rune details and a second tap unequips; 97 Ogham effects have selectable discrete levels. Intermediate bonuses reconstructed from published endpoints remain provisional pending Prilus source values. See [Ogham inventory](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md), [effect levels](features/23-OGHAM-EFFECT-LEVELS.md), and [0.3.12g release notes](RELEASE-0.3.12G.md).

**Historical 0.3.12e Ogham Draft:** Introduced the inventory, Arcana five-slot equipment and 30 recipes; the old separate Rune mode is now replaced by the single EV Item Type selector. [Ogham guide](features/22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md).

**Litany equipment correction:** Murias Water is exclusively a 1–10% whole-number Healing Potency roll; general enchant lines supply whole-number Healing and Magic Attack, not Party Healing/potency. Robe ends the 3×3 grid and Echostone sits below it. Schema-v6 saves discard former unsupported fields without dropping valid equipment selections. See [Harmonic Saint](features/20-HARMONIC-SAINT-LITANY-DRAFT.md).

**Music:** Instrument Polyphony +6–9 and Tempo +4–5; instrument-exclusive upgrade applies to BFO/Vivace only; expanded buff sources and sets survive edits. See [Music and Puppeteer](features/12-MUSIC-AND-PUPPETEER.md).

**Leaderboard:** A real Midir-46.b Alchemic Sharpshooter comparison import has now been tested for five players, 244 exact hit events, 25 independent use markers, 30s totals, per-skill names and bounded best-10s windows. See [Leaderboard Comparisons](features/21-LEADERBOARD-BURST-COMPARISONS.md).

**Personal Bests:** [Personal Bests comparison imports and mobile report orientation](features/21-LEADERBOARD-BURST-COMPARISONS.md). Full-session analysis remains independent.

The Harmonic Saint Litany Lab adds three Murias Relic effect/enchant slots, video-sourced Spirit Weapon augment trees, fixed Pulse, Healing-only Amulet, and S50-conditional Dark Erg in the wand slot. Full mechanics, source status and UI behavior are documented in the [Harmonic Saint guide](features/20-HARMONIC-SAINT-LITANY-DRAFT.md). The prior release also added SG and Litany compact cards.

Resonant Litany / Dissonance Lab is documented in [Harmonic Saint guide](features/20-HARMONIC-SAINT-LITANY-DRAFT.md). The **boost cards** now match the SG Oath Maxing visual pattern with icon, checkbox, compact values and Edit action. Sacred Guardian’s **relic, Ophelia’s Tears, and Alban Knights Emblem** were moved from an oversized equipment/persona panel into the same Available buffs grid, with their rank, timer and rune/emergency controls preserved behind Edit. UI vocabulary is updated for English, Korean and Spanish. See the [SG guide](features/08-SACRED-GUARDIAN-OATH.md) and [language guide](features/19-LANGUAGE-SUPPORT.md).

## Release history and change records

- [0.3.22b — Litany estimate refinement](RELEASE-0.3.22B.md)
- [0.3.22a — Provisional Litany and impact recognition](RELEASE-0.3.22A.md)
- [0.3.22 — Secrets & Mastery](RELEASE-0.3.22.md)
- [0.3.21 — Mastery & Coordination](RELEASE-0.3.21.md)
- [0.3.20 — Achievement expansion](RELEASE-0.3.20.md)
- [0.3.19b — Version label cleanup](RELEASE-0.3.19B.md)
- [0.3.19a — Contextual desktop and mobile installation](RELEASE-0.3.19A.md)
- [0.3.19 — Desktop installation and migration](RELEASE-0.3.19.md)
- [0.3.18 — Imported burst highlights](RELEASE-0.3.18.md)
- [0.3.17c — Bachram Boost reset boundaries](RELEASE-0.3.17C.md)
- [0.3.17b — Bachram Boost evidence](RELEASE-0.3.17B.md)
- [0.3.17a — Time Shift evidence](RELEASE-0.3.17A.md)
- [0.3.17 — Ogham color tags and orientation](RELEASE-0.3.17.md)
- [0.3.16g — Complete Ogham reference artwork](RELEASE-0.3.16G.md)
- [0.3.16f — Ogham reference artwork](RELEASE-0.3.16F.md)
- [0.3.16e — Midir 51 compatibility](RELEASE-0.3.16E.md)
- [0.3.16d — Ogham asset cleanup](RELEASE-0.3.16D.md)
- [0.3.16c — Ogham rune art expansion](RELEASE-0.3.16C.md)
- [0.3.16b — Sacred Guardian presentation](RELEASE-0.3.16B.md)
- [0.3.16a — Secret Sauce-aware backups](RELEASE-0.3.16A.md)
- [0.3.16 — Portable Profile Backups](RELEASE-0.3.16.md)
- [0.3.15c — Profile backup reliability](RELEASE-0.3.15C.md)
- [0.3.15b — Ogham navigation label](RELEASE-0.3.15B.md)
- [0.3.15a — SG, Rune and Bandit visual polish](RELEASE-0.3.15A.md)
- [0.3.15 — Bandit Hunt exploration](RELEASE-0.3.15.md)
- [0.3.14a — Mobile presentation refinement](RELEASE-0.3.14A.md)
- [0.3.14 — Sacred Guardian Echostone planning](RELEASE-0.3.14.md)
- [0.3.13b — Sacred Guardian stat-cap recommendations](RELEASE-0.3.13B.md)
- [0.3.13a — Sacred Guardian checklist refinement](RELEASE-0.3.13A.md)
- [0.3.13 — Native offline session ZIP importing](RELEASE-0.3.13.md)
- [0.3.12r — Grade-colored Rune inventory borders](RELEASE-0.3.12R.md)

- [0.3.12q — Compact, scrollable Rune inventories](RELEASE-0.3.12Q.md)
- [0.3.12p — White/Golden Herb artwork correction and cumulative release](RELEASE-0.3.12P.md)
- [0.3.12o — Ogham inventory layout and socket refinement](RELEASE-0.3.12O.md)
- [0.3.12n — shared herb sprites](RELEASE-0.3.12N.md)
- [0.3.12m — Rune and Reforge visual polish](RELEASE-0.3.12M.md)
- [0.3.12l — compact rune editor, movable group boxes and unified EV Item Type](RELEASE-0.3.12L.md)

- [0.3.12k — persistent rune organization, simulated collection and live equipped comparison](RELEASE-0.3.12K.md)

- [0.3.12i — visual rune picker and game-inspired stone artwork](RELEASE-0.3.12I.md)

- [0.3.12h — Ogham glyph centering and optical sizing](RELEASE-0.3.12H.md)

- [0.3.12g — Ogham pentagon board and discrete effect levels](RELEASE-0.3.12G.md)
- [0.3.12e — Ogham tracker and EV reroll draft](RELEASE-0.3.12E.md)
- [0.3.12c — Music Calculator and leaderboard compatibility](RELEASE-0.3.12C.md)
- [0.3.12a — Harmonic Saint and Murias improvements](RELEASE-0.3.12A.md)
- [Complete numbered-source change history](CHANGELOG.md)

Earlier release changes are retained in the cumulative changelog and feature guides; standalone notes should remain in this documentation folder, not the application root.

## Run and publish

For local desktop use, extract the full application together and open `Midir Companion.html` in Chrome/Edge. For mobile/home-screen installation, host the contents of the application folder at the root of an HTTPS GitHub Pages site; GitHub Pages serves `index.html`. The manifest and service worker provide an offline-capable app shell after resources are cached. Imported reports and player profiles live in **local browser storage**, not on GitHub or a shared server.

The Companion is an independent training and analysis application. It does not capture live gameplay or authenticate Mabinogi accounts. Simulated economy rates and training damage models are not official game data.

**Data safety:** Export full-profile backups regularly, retain original combat-report exports, and do not assume mobile and desktop saves synchronize. Different browser origins store separate profiles. AI was used in developing the application.

## Next development phase

The [Rotation Highlights next-chat handoff](ROTATION-HIGHLIGHTS-NEXT-CHAT-HANDOFF.md) describes the skill-cooldown, shape and activation-detection research plan. This is forward planning, separate from the implemented 0.3.11i application.

**0.3.11a historical release:** [Hotfix release and tests](HOTFIX-0311A-RELEASE-AND-TESTS.md).  **0.3.11b release:** [Equipment editor and set-bonus changes](HOTFIX-0311B-EQUIPMENT-EDITOR-AND-TESTS.md). **0.3.11c release:** [Compact calculator and manual slot overrides](HOTFIX-0311C-COMPACT-MUSIC-CALCULATOR.md). **0.3.11d release:** [Theta judgment and on-deck notes](HOTFIX-0311D-THETA-TIMING.md).

### Previous milestone: 0.3.11i

The Music Calculator gear editor preserves internal scrolling and numeric focus while live results update. The preceding updates added the Blue Echostone slot (0.3.11h), nine-cell equipment arrangement (0.3.11g), Vertrag supply shop and Thunderblight-priority Theta scheduling (0.3.11f), and the earlier training and calculator improvements. See the [historical changelog](CHANGELOG.md) for version-specific source references.

## New import evidence and mobile auto-rotation

See [`features/21-LEADERBOARD-BURST-COMPARISONS.md`](features/21-LEADERBOARD-BURST-COMPARISONS.md) for independent 10/30/60-second boss comparison imports, bounded rolling observations and schema limits. The mobile full-screen reader follows device orientation when OS rotation is enabled, without forcing rotation.
