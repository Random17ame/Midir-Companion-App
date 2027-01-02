# Arcana field guides

**Applies to:** Arcana Companion 0.4.93m.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

Available simulator links appear before the Arcana strategy summary, which is retained in Skill Knowledge. Tool links use a compact two-column grid on narrow screens.

## Current scope

- Select an Arcana from the responsive icon tabs; full names, abbreviations or icons appear as space permits. Animation previews highlight class-specific system tools and respect reduced-motion preferences.
- The Arcana Simulators landing area includes field-guide material across ten Arcana choices and links to relevant practice modes. The descriptions are educational prompts and local training references, not imported combat events.
- Skill icons and character artwork are drawn from bundled local registries where available.

- All 9 Alchemic Sharpshooter, 9 Dark Diviner and 12 Elemental Knight skill entries reflect the first wording audit. Longer entries render with paragraphs, elemental pairings as a list, and supported bold emphasis. The other Arcana remain on their existing wording; the next audit begins with Harmonic Saint. Existing English field-guide prose coverage is retained. Charge uses the packed Close Combat skill 20011 icon, not Fire Shield.

## Evidence distinction

- Skill descriptions, cooldown models and simulator behaviors should not be confused with actor-verified report evidence or current live-game balance. Rotation Highlights applies separate recorded-evidence constraints.

## Ogham Rune Inventory

Every Arcana reference page offers a shortcut into the shared Ogham inventory and per-Arcana rune loadouts. The current Arcana selector is stored independently of the item inventory; 30 recipes are displayed as planning hints (ten upcoming NA). Existing skill diagrams and combat calculators do not change; see [Ogham guide](22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md).

## Arcana distinctions

Each landing page shows earned medal families beneath the Arcana heading. Select a medal to view its milestones and stored qualification details. Combat medals are drawn from the saved distinction ledger only when Secret Sauce is enabled; associated local training medals remain visible. Page navigation does not initiate scoring. The selected character’s saved best can exceed the highest 4m/s Arcana award threshold. See [Achievement Book](11-ACHIEVEMENTS-AND-RECORDS.md).

The Arcana menu can prepare one likely visible feature during browser idle time based on actual prior visits or deliberate hover/focus. It does not score recordings, save the profile or block other navigation; see [Settings and application](16-SETTINGS-AND-APPLICATION.md) for guardrails.

## Skill Knowledge reading panels

Every skill card uses a consistent-height preview. Longer descriptions offer **See More...**, opening a full, individually anchored reading panel over the existing grid. **Collapse** or Escape returns to the same card, without changing the page layout or scroll position. Very long descriptions may scroll within the panel on small screens.

## Source references

1. Guide content and routes: [`app.js`](../../Companion%20Files/app.js), [`data.js`](../../Companion%20Files/data.js).
2. Cooldown/reference tables: [`rotation-reference.js`](../../Companion%20Files/rotation-reference.js).
3. Skill artwork: [`rotation-skill-icons.js`](../../Companion%20Files/rotation-skill-icons.js).
