# Music Lab and Melodic Puppeteer

**Applies to:** Arcana Companion 0.4.93m.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Music calculator rules and input stability

**2026 instrument enchant values:** The instrument Prefix **Polyphony** offers **+6 to +9 Music Buff Effect** (formerly +4 to +7), and the Suffix **Tempo** offers **+4 to +5** (formerly +2 to +3). The instrument slot rolls are selectable from those updated ranges; existing gear-library instruments using these named enchants migrate their saved rolls **+2 once per physical item** as the live-game update applies to already-enchanted gear. Shared gear tabs remain shared; per-item and per-set manual enchant overrides are never rewritten. `Companion Files/app.js` (`MUSIC_ENCHANT_CATALOG`, `musicUpgradeInstrumentEnchantRolls`, `musicGearState`); Nexon *Renovation: Season 8 Update*, September 10, 2026, https://www.nexon.com/mabinogi/news/ (detailed notes mirrored at https://test.labanyu.com/global-official/notice/14279?page=1).

**Source help and Fairy Dragons:** Hover bonus labels for a short source explanation and configured detailed tooltip, or tap the information label. Sonic Wave is +3 shared Music Buff Effect. Harmony is a separate +2 for the matching song: red Battlefield Overture, blue Vivace, green Harvest Song, with independent selections. The separate Harmony term adds 2% of the unmodified skill base (not two general buff points); see [Japanese player formula testing](https://aonasuzutsuki.hatenablog.jp/entry/2023/09/24/144405). Legacy Harmony-enabled profiles mark all three provisionally and request review because former saves did not identify the dragon color. Official [Fairy Dragon announcement](https://www.nexon.com/mabinogi/news/19960/sealed-dragon-pet-box).

**Instrument grade and special upgrades:** Masterwork Soul Liberator Lyre retains the +7% maximum preset; Korean [New Rise update](https://mabinogi.nexon.com/page/news/notice_view.asp?id=4892875) documents +5.65–7% to BFO/Vivace attack. Instrument-exclusive special-upgrade stages retain their prior numerical values but are limited to attack effects, per [February Quality of Life Update](https://www.nexon.com/mabinogi/news/35462/february-quality-of-life-update). Critical chance, speed and other songs do not receive either attack multiplier.

**Expanded panels remain open:** **Other buff sources & settings** and **Manage sets · compare bonuses** retain their open state when changing input values, while the application rerenders the calculator. Input values, player/gear profiles, original scroll context and individual instrument editor scroll remain intact. `Companion Files/app.js` (`musicBuffSections`, `musicGearPanel`, `musicGearRefresh`, `musicBuffBind`); `tests/music0312c_browser_test.py`, `tests/music0312c_upgrade_enchant_test.js`.

## Harmonic Saint — Resonant Litany / Dissonance Lab

A separate compact Healing/Party Healing and Dissonance calculator appears in the Harmonic Saint hub beside Rate Isn’t a Lie. It now uses the Music-style 3×3 equipment board with per-slot enchant, water, reforge and 10-point set-effect controls, Nightbringer/Soul quality presets, Wand Erg selectors and compact boost checkboxes. It does **not** share Music gear formulas or alter those calculations. For current inputs and limitations see [`20-HARMONIC-SAINT-LITANY-DRAFT.md`](20-HARMONIC-SAINT-LITANY-DRAFT.md). `Companion Files/hs-litany-lab.js`.

## Music tools

- The Music Buff Effect Calculator models input stats and bonuses. A separate playful “Rate Isn’t a Lie” performance activity is displayed on the same page. The calculator and the performance simulator work on phones. Assign Bard skills by dragging a tile onto a hotkey slot or tapping a skill then a slot; drag to rearrange, long-press to clear during setup, and tap an assigned hotkey during a performance to cast. The on-slot cooldown display and desktop keyboard inputs use the same performance engine.
- Music and Rotation Crafter finish their live sessions before navigation away or Arcana changes; changing the interface language while a music session is active preserves Begin/Finish visibility and cooldown state. Confirmed prestige celebrations may appear after Finish, without leaving the activity.
- Calculated and simulated values are training estimates and should not be presented as verified in-game buff rates.

## Rhythm practice

- Melodic Puppeteer Cutting Chorus practice works on desktop using separate mouse aiming and keyboard activation, and has implemented touch-aim pointer plus distinct skill trigger buttons. The activity is accessible through the mobile Arcana hub, with separate touch aiming and skill triggers. Saved records use the Companion’s existing profile integrations.

## Music achievements

Battlefield Overture (680) and Vivace (192) are alternatives throughout new combat achievements: union timed intervals, never sum overlapping coverage. March Song (193) and Pall of Ruination (803) remain separate effects. Numeric recipient milestones use explicitly covered MCMBAMAX (Overture), LSMA or MFCP (Vivace) measurements from comparison exports; no caster-strength inference. Full-report numeric strength and caster-specific awards await verified evidence.

## Cutting Chorus touch input

On touch screens, aim by dragging a finger or stylus inside the playfield and trigger timing independently with the individual Melodic Puppeteer and base puppet skill buttons below it. Dragging or tapping a note in the playfield never scores it; a note is credited only when a separate rhythm button is pressed while the aiming cursor is near it within its timing window. Distinct skill buttons allow Hard mode to enforce its existing no-repeat rules. Desktop mouse aiming plus keyboard timing remain unchanged. `Companion Files/mp-rhythm.js`; `Companion Files/styles.css`.

## Cutting Chorus skill trigger panel

On touch screens, the trigger panel shows Melodic Puppeteer skills and base puppet skills in a shared compact icon bank, with Cutting Chorus on its own row. Each button displays a **cooldown** based on current Rotation Highlights minimums; numbered Puppet Acts have a provisional fixed +3s penalty. Cutting Chorus retains the 4s/2s Link toggle. For base skills without a known minimum, the provisional value may be zero. Hard mode tracks the last two distinct skill inputs, and aiming and triggering remain separate touches. PC mouse-and-keyboard play is preserved. Source: `Companion Files/mp-rhythm.js`, `Companion Files/styles.css`.

## Mobile access

Cutting Chorus is available from the mobile Arcana hub. The skill trigger panel preserves separate aim and timing inputs; direct tap-to-hit is not supported. The legacy generic keyboard-only drill remains restricted on mobile. Physical-device multi-touch comfort and responsiveness still need verification. `Companion Files/app.js` (`MIDIR_MOBILE_DESKTOP_ONLY`); `Companion Files/mp-rhythm.js`.

## Music Calculator equipment sets and enchant/reforge editor

**Buff Set tabs** model a complete nine-slot loadout (eight ordinary gear slots plus a Blue Echostone): Accessory 1, Accessory 2, Wings, Hat, Body, Boots, Gloves and Instrument. Each *physical item* has its own name, slot-restricted Prefix/Suffix enchant rolls and up to three independently configured reforge lines. The compact, icon-based equipment board opens an individual item editor when the user taps a slot. An item belongs to the shared equipment library, and multiple buff sets can equip the **same item ID** (including the same instrument, its upgrades, quality and special upgrades). Editing that shared item changes all sets that use it. **Make separate copy** creates an independent copy attached only to the active tab; **New item** creates an empty replacement, and the Equipped item dropdown selects an existing compatible item. The same physical accessory cannot occupy both accessory slots of a single tab. `Companion Files/app.js` (`MUSIC_ENCHANT_SLOTS`, `musicGearState`, `musicGearItemSummary`, `musicBuffBind`).

Normal, Excellent and Inspiring Performance Effect reforges live on individual equipment items, rather than in an independent floating group. The reforge dropdowns use `window.MIDIR_REFORGE_TABLE` from the existing Reforge Simulator, with the simulator’s normal and limit-break caps for the selected slot; each item has at most three lines and a duplicate effect is unavailable on other lines. Special Ethereal Chiffon Wings are non-reforgeable. The center-right Blue Echostone slot supports exactly one Blue-eligible reforge and no enchants, Murias Water, grade or special upgrades. Its level is capped at the simulator’s normal Echostone roll maximum; equipment limit-break levels are not available to Echostones. For a matching-name reforge, if the Echostone level exceeds every individual equipped gear line, it replaces their sum rather than stacking with them; if not, the ordinary gear lines retain their sum. Inspiring Performance Rate is also available in the Echostone slot as an informational rate, distinct from Inspiring Performance Effect. Echostones are reusable across buff sets and can be copied independently. All existing song-specific reforges, including **March Song Walking Speed**, live in the same three-line editor; Mount Speed is no longer part of the calculator. **Enduring Melody Defense Reforge** is included (up to level 3, adding +1 base Defense per level before the existing performance multiplier). Instrument grade, special upgrade level and instrument-specific buffs travel with the physical instrument and are not editable in other slots. Song selection changes the result preview and side-by-side comparison of every named set. `Companion Files/app.js` (`MUSIC_GEAR_REFORGES`, `musicBaseEffects`, `musicCalcForKey`, `musicGearCompare`).

Equipment combination effects are configured per slot, rather than in a separate global field. Supported options are **Special Ethereal Chiffon Wings** (+1 Music Buff Effect and +2 Inspiring Performance Rate; the rate is not treated as buff magnitude), **Seraphic Cantabile bangles** (Battlefield Overture +5%), and **Troubadour** hat/wig (Vivace +3%), bodywear (Battlefield Overture +3% and Enduring Melody +3%), gloves (Harvest Song +3%, Lullaby +3%) and boots (March Song +3%). Duration and Fantastic Chorus bonuses are not modeled. **Named set bonuses never stack with the same name; the highest value applies.** Equipping Seraphic bangles with Troubadour bodywear produces Battlefield Overture +5% (not +8%) plus Enduring Melody +3%. Removing Seraphic restores Troubadour Battlefield Overture +3%. Old global set values remain visibly unassigned and their Battlefield Overture effect participates in this same maximum calculation until replaced by equipment-slot selections. `Companion Files/app.js` (`MUSIC_SLOT_SET_EFFECTS`, `musicGearSetStat`, `musicGearSetEffectsEditor`). Sources: supplied Mabinogi World Wiki HTML captures for the three equipment sets.

Enchant Effects defaults to the sum of equipped physical-item enchant contributions. Each item can use its automatic Prefix/Suffix subtotal or an optional **per-item manual enchant amount**, including an explicit zero; blank or **Use this item’s enchants** resets that item to automatic. A typed **overall Enchant Effects override belongs only to the selected buff set**, takes final precedence over the sum of all automatic/manual item enchant contributions, and persists until **Use equipped total** resets it to automatic mode. Per-item enchant overrides neither alter reforges, instrument upgrades nor named equipment combination bonuses. Older 0.3.11 enchant selections migrate into the initial gear items. Old flat reforge values are **kept as visibly unassigned, still-counted values** until a user chooses their original gear slot; assigning one to an item in a copied set first detaches the shared item so another set is not modified or double-counted. Legacy Mount Speed is ignored without removing unrelated saved profile data. The removed duplicate `musicKnowledgeReforge` is not counted. `Companion Files/app.js` (`musicGearState`, `musicGearUnassigned`, `musicGearValue`).

**Holy Water of Murias (0.3.11c):** It is attached to each eligible physical item, not a global input. Two accessories, hat, body, boots, gloves and instrument can each contribute **+1 Music Buff Effect** (maximum automatic +7); wings and Blue Echostones are excluded. The equipment board shows the auto total and applied total. A nullable whole-set Murias override replaces the auto sum for the selected buff tab; blank or **Use slot total** returns to automatic, and an explicit zero is valid. Shared items carry their Murias status across tabs; copied physical items are independently editable. Prior saved nonzero flat Murias amounts are retained as visible **whole-set overrides** so no unknown equipment is guessed and no bonus is counted twice. The old standalone Murias field is removed from the advanced source-input panel but the historical value is preserved for migration. `Companion Files/app.js` (`musicGearMuriasTotal`, `musicGearMuriasApplied`, `musicGearState`).

The calculator places its live four-stat result strip above the compact equipment slot board and keeps those results visible while scrolling the calculator. The slot modal pins an independent Normal/Excellent/Inspiring preview, including while editing its manual override. Item management/copies remain inside the modal; buff-source fields and compare/set management are collapsed by default and available on demand. The new per-item override precedence, sharing/copying and reload were checked with automated phone-sized browsers; full physical-phone interaction and real HTTPS backup/restore remain to be verified. `Companion Files/styles.css`.

## Compact Cutting Chorus controls (current)

On mobile the twelve Melodic Puppeteer/puppet skill controls appear in a compact icon bank, with Cutting Chorus on its own row. The bank no longer uses a separate scrolling region. Starting practice brings the aiming field into view so the aiming field and controls can be operated together. Skill-specific cooldown indications, Hard mode and separate aiming/triggering are preserved. `Companion Files/mp-rhythm.js`; `Companion Files/styles.css`.

### Gear edit scroll behavior

Changing an enchant, reforge, roll, item value or equipment toggle preserves the editor scroll offset as the live preview recalculates. Numeric field focus is restored without scrolling the dialog back to the top. Switching equipment items opens the newly selected editor normally.

## Harmonic Saint sibling calculator

The Harmonic Saint Arcana hub now also offers a separate [Resonant Litany / Dissonance preview](20-HARMONIC-SAINT-LITANY-DRAFT.md). It uses Healing/Party Healing recovery, **not Music Buff Effect**; no instrument, Song, Echostone music state or music equipment definitions are changed by it. The reforge/Echostone accessory-total comparison is documented as a different interpretation from this page’s existing per-line music precedence.

## Mastery records and evidence

Cutting Chorus now records completed sessions, best accuracy, best combo and chorus hits, perfect and Hard perfect sessions. Stopping early does not count. Tuan renewal awards use explicit full-session extension metadata, or the conservative interval-pattern fallback, with condition 1124; damage music alternatives remain Overture/Vivace. See the [achievement evidence rules](11-ACHIEVEMENTS-AND-RECORDS.md).

## Untimed performance practice

Rate Isn't a Lie is untimed practice with in-activity Begin/Finish controls and real simulated cooldowns. Music gear achievements recognize meaningful distinct saved gear sets and modeled buff values, rather than requiring a separate instrument for each buff.

## Responsiveness

Cutting Chorus reuses note elements rather than recreating them each frame. Timing, scoring and rewards are unchanged.

Cutting Chorus evaluates input against the current monotonic run clock rather than the last rendered frame. Existing hit windows and expiration rules remain intact.

The Bard Buff Simulator shares the custom skill-key editor with Rotation Crafter, with separate saved bindings. Existing assignments and touch controls are retained; the former F1–F12 slots are unbound by default.

## Source references

1. [Application and music calculation](../../Companion%20Files/app.js).
2. [Puppeteer rhythm engine](../../Companion%20Files/mp-rhythm.js) and [shared styles](../../Companion%20Files/styles.css).
3. [Litany calculator](../../Companion%20Files/hs-litany-lab.js).
4. [Music upgrade and enchant regression](../../tests/music0312c_upgrade_enchant_test.js) and [browser regression](../../tests/music0312c_browser_test.py).
5. [Renovation: Season 8 update mirror](https://test.labanyu.com/global-official/notice/14279?page=1) and [February quality-of-life patch notes](https://steamdb.info/patchnotes/21820516/).
