# Equipment simulators, upgrades and economy

**Applies to:** Arcana Companion 0.4.94c.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Current tools

- **Reforge:** item/effect pools, modeled rolls, Dazzling tools, Echostone-specific selection and simulated Auction House features.
- **Erg:** B/A/S progression, simulated success rates and equipment handoff.
- **Special Upgrade:** R/S upgrade steps, stone classes, modeled failure/protection/recovery rules and shared storage identity.
- **Storage Chest and shared resources:** simulated gold, stones, items and rewards across compatible modules.

## Equipment identity and eligibility

- The Reforge/Echostone workspace shows the selected item sprite and name in the existing bordered action panel with the Reforge/Stim button; the floating icon above the selectors is removed. On narrow screens the panel stacks above the results. Item selection, tool choice, probabilities, costs and transfer rules are unchanged.

- Equipment moved between supported simulators is intended to preserve the same item identity and attached progress. Off-hand and non-eligible categories are guarded by their receiving module.
- Special Upgrade tracks step/type/state; it is not an official item damage-stat calculator.

## Simulation disclaimer

- Upgrade odds, market valuations and rewards are fictional training/economy simulations, **not real Mabinogi probabilities or prices**. Check the simulator UI for the currently selected route, stone and anvil.
- Save and restore integrated balances through the Companion’s full-profile backup, not a copy of a single module’s local storage.

## Ogham Rune practice and the Storage Chest

The EV Reforge Simulator uses **one Item Type selector** for normal equipment, Echostone and Rune, rather than separate mode buttons. Rune opens the 26-stone visual word picker and read-only randomly rolled effect lines, with lock toggles and the next-roll cost. **Unlocked rerolls cost Gold only (5,000)**; locked lines add the documented Companion-practice Herb cost. Each rune retains its own reroll count and spending ledger, with a confirmation-based **Disassemble** practice refund. See [Ogham rune inventory and simulator](22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md) for exact rules.

The **same full Storage Chest** appears beneath Rune rerolls and ordinary reforges, backed by the existing Reforge Gold chest (`midir-reforge-sandbox-v1`) and Herb Collection chest (`midir-companion-herb-chest-v1`). Gold and Herb amounts update after a paid roll or Disassemble refund. Rune mode shows the shared balances and saved equipment inventory but suppresses equipment-specific purchase/withdraw/transfer buttons to avoid offering actions that cannot be completed from that view. This does not introduce a separate Rune currency, alter unrelated inventory, or rename storage keys.

All eight herb resource slots reuse the gathering game’s canonical sprite and name. Rune next-roll costs, accumulated spending and refund previews use the same art at compact sizes.

Gold/Herb costs and Disassemble refunds are **Companion practice economics**, not a representation of real in-game material or refund recipes. Catalog-development JSON loading is no longer shown in the player-facing simulator.

**Bandit Hunt (0.3.15):** rewards continue to credit the shared Ducat balance immediately. Failed encounters can remove only current-hunt net earnings, capped by the balance above the hunt's starting balance; no negative balance or debit of pre-hunt Ducats. Lost unclaimed map prizes never credit the chest. Finished-run records use net earnings.

## Holy Water of Murias

The Brí Leith Training Shop sells **Golden Water of Murias** for 150 Training Points and **Holy Water of Murias Memory Scrolls** for 220. Both use the shared inventory. Golden Water rolls only the existing effect's value uniformly across its original range (even if the value decreases or is unchanged); fixed-value blessings cannot consume a bottle. A Memory Scroll consumes one item to generate one fresh blessing from the normal distribution, then lets the player choose the original or the new result. A pending selection persists through reload and backup and prevents modifying or transferring the currently selected item until resolved. Only one line is retained. Both simulators display the preserved blessing when a weapon transfers through Erg or Special Upgrade and back to the Storage Chest. Prices are provisional simulator balance.


Select equipment using the existing reforge item list (not Echostones), then **Bless**. A blessing is independent of reforge lines and other equipment upgrades; **Cleanse** removes it. Blessed equipment is untradeable and cannot be listed on the simulated Auction House. Storage Chest, ordinary local saves and progress backups retain the blessing. The 40 effects and inclusive integer ranges follow the provided official update table. The simulator chooses uniformly among all effect/value pairs, not among effect types; this is a user-approved simulation rule, not an official probability statement.

## Unified equipment rolls and Memory Jewels

- Equipment reforges and Murias blessings share one results panel and Save action. The Reforge and Bless action cards offer a switch only while an alternate tool or water is owned. Memory actions appear only when the respective consumable is owned.
- A Memory Jewel consumes one jewel and rolls a new full reforge using the selected tool (including normal Dazzling tool consumption), then lets the player keep the entire original or new result. Murias blessings remain unchanged. Pending choices persist and prevent other equipment actions until resolved.
- Memory Jewels cost 18 Chunks in Crom Bás Invaders or 450 Sigils in Theta Containment; these are provisional simulator prices. Brí Leith continues to offer Golden Water and Memory Scrolls, not Memory Jewels.

## Owned equipment loadouts

The Vault equipment planner tracks actual owned items independently of the simulators, using shared item identities and up to twenty additional talent/Arcana sets. Retained slots carry forward when switching; the secondary weapon pair remains common to all sets. See [the release notes](../RELEASE-0.4.93.md) for the catalog and current limitations.

Item-specific inventory art appears locally in equipped slots, the owned equipment list, editor preview, and applicable recommendations. Clothing variants share a single listing and use a representative inventory icon; missing and unreleased icons use the category fallback. See [icon sources and coverage](../RELEASE-0.4.93B.md).


## Equipment editor refinements

Loadout tabs use talent skill icons. Equipment grade and grade bonus replace level/quality editing. Paired weapons and offhands divide the tier bonus equally, including Scythe and Astrology Orb; Soul Liberator is fixed at Masterwork and maximum bonus. Exact Perseus/Demolition grade subranges remain available for manual entry within their tier caps. Grade fields are weapon-only. Known set effects are item-driven and editable up to 10. Enchant and reforge dropdowns include custom overrides, reforge levels are capped at 25, and spirit weapon levels range from 1–100. Robes and wings share a slot; only wings are enchantable.

The Vault displays an equipment preview directly below the Achievement Book. Its skill-icon tabs switch the same active loadout as the full editor, while hovering, focusing, or tapping equipment opens its recorded details. The Set up equipment / Edit equipment button opens the full editor.

## Equipment goals

The equipment goals section follows the Vault equipment preview. A player can set multiple simultaneous goals from recommendations, any released catalog equipment, or custom names, enter a price and current gold, and use +1m or −1m to adjust savings. Source-specific run counts are tracked manually by dungeon for the current server week (Thursday 7 AM Pacific). The standard targets are 3 Glenn Bearna, 10 Crom Bás, and 21 Shineseekers, with a separate daily Shineseeker count; custom weekly targets are available for other sources. Completing a goal clears it and plays a brief celebration without recording past completions. Source mappings and recommendations are not exhaustive; no live market data is used.

Purification (10/week) and Chronicle (5/week) support S Erg and protective special upgrade stone goals. Soul Liberator goals use an adjustable Brí Leith weekly target (five by default) with the corrected escalating NPC pass costs and estimated 1.3m check net; estimated net assumes one NPC pass per logged full clear and does not modify gold savings.

The equipment goal roadmap follows the ordered stages in [0.4.93h release notes](../RELEASE-0.4.93H.md). The first outstanding stage appears in the editor; later goals remain manually selectable. An equipment checkbox represents currently equipped or unequipped, while unspecified slots retain their normal swap behavior. Equipment names are derived from the recorded blessing, enchants and Spirit status without altering base catalog identities.

## Multiple simultaneous goals and robe journey

Each goal has independent allocated gold, target, and completion/removal controls. Shared weekly dungeon counts are reused between goals tracking the same source. Existing single-goal profiles migrate without losing their progress. Void, Abyssal, and Destructive Robe goals have an editable BME collection target and share one persistent robe journey. Default estimates are 49, 94, and 139 BME respectively (seven Void crafting attempts at seven BME each, plus 45 for each crest). Base ten-attempt budgets are 70, 115, and 160. Actual costs change with crafting progress, buffs, failures, refunds, and owned lower-tier robes. Log eligible runs and obtained drops separately. Runs since last BME can exceed 70 and reset on a recorded drop, not on a timer; total runs remain across weekly resets and goal switches. Purchased or previously owned materials count toward collection without changing personal drop rate. Edit totals to correct records.

Inventory artwork uses a shared lossless equipment icon pack for the editor, preview, calculators, and showcase export; loose source PNGs are no longer required.

## Title and enchant audit (0.4.94)

The equipment catalog includes stat-bearing anniversary and progression titles and ten Arcana-specific secondary titles. Conditional effects are shown in the title selector and resolved only for the selected loadout Arcana when exporting/importing. Eochaid combines base and HS music bonuses to +13; Iolar uses the updated +0.5m Pledge radius. Hyacinth is selectable but its NA source remains unverified. The curated source overlay is in tools/gear-title-enchant-overlay.json.

Choose a loadout's Purpose independently of its talent: Sacred Guardian Damage, Defense or Virtuous Oath; Fighter Damage or Debuff; music General, Normal, Inspiring or Excellent, with optional specific buff skill. Oath and Fighter debuff sets skip damage-only weapon milestones and piercing goals. Oath prioritizes HP, defense and protection; Fighter support uses Uppercut reduction and cooldown lines. Music advice filters eligible performance and named-skill lines and known set effects. The Oath calculator still requires confirmed character-sheet values; the planner does not invent unrecorded equipment stats or automatically calculate the Oath cap.

## Showcase exports (0.4.94a)

Share set, item, or goal recommendation opens the PNG export dialog. Choose Vertical (content-sized portrait), Horizontal (16:9), or Square (1:1); the last used format is remembered locally. For an entire loadout, choose a first and optional second distinct set. Comparisons use main gear for retained slots in both sets, align matching equipment slots and outline changes, including unequipped items. Export leaves the active set and profile unchanged. Long names and details wrap without truncation; dense sets produce larger images. Theme colors, local embedded icons and Nexon attribution are retained.

## Source references

1. Reforge and item rules: [`reforge-simulator.js`](../../Companion%20Files/reforge-simulator.js), [`reforge-data.js`](../../Companion%20Files/reforge-data.js).
2. Erg: [`erg-simulator.js`](../../Companion%20Files/erg-simulator.js).
3. Special Upgrade: [`special-upgrade.js`](../../Companion%20Files/special-upgrade.js).
4. Chest, save and economy integration: [`app.js`](../../Companion%20Files/app.js).
