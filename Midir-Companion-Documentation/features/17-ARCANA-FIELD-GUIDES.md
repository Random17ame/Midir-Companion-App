# Arcana field guides

**Applies to:** Midir Companion 0.3.22d.

Available simulator links appear before the Arcana strategy summary, which is retained in Skill Knowledge. Tool links use a compact two-column grid on narrow screens.

**Scope:** Current implemented behavior only. Historical changes are recorded in [`CHANGELOG.md`](../CHANGELOG.md).

## Current scope

- The Arcana Simulators landing area includes field-guide material across ten Arcana choices and links to relevant practice modes. The descriptions are educational prompts and local training references, not imported combat events.
- Skill icons and character artwork are drawn from bundled local registries where available.

## Evidence distinction

- Skill descriptions, cooldown models and simulator behaviors should not be confused with actor-verified report evidence or current live-game balance. Rotation Highlights applies separate recorded-evidence constraints.

## Source references

1. Guide content and routes: [`app.js`](../../Companion%20Files/app.js), [`data.js`](../../Companion%20Files/data.js).
2. Cooldown/reference tables: [`rotation-reference.js`](../../Companion%20Files/rotation-reference.js).
3. Skill artwork: [`rotation-skill-icons.js`](../../Companion%20Files/rotation-skill-icons.js).

## Ogham Rune Inventory (0.3.12e Draft)
Every Arcana reference page offers a shortcut into the shared Ogham inventory and per-Arcana rune loadouts. The current Arcana selector is stored independently of the item inventory; 30 recipes are displayed as planning hints (ten upcoming NA). Existing skill diagrams and combat calculators do not change; see [Ogham guide](22-OGHAM-RUNE-INVENTORY-AND-SIMULATOR.md).
