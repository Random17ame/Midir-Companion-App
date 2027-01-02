# Arcana Companion 0.4.93e

- Shared robe/wings slot; only wings support enchantments.
- Native enchant and reforge dropdowns with a custom override option.
- Reforge levels capped at 25, retaining lower catalog limits where available.
- Weapon grades display None when unspecified; nonweapon grade fields are hidden.
- Direct slot checkboxes for retain and unequip.
- Echostone color is the equipment identity.

Migration: when both old robe and wings slots contain equipment, the robe assignment takes precedence; both items remain in inventory. Existing out-of-range reforge levels are capped at 25. Previously recorded nonweapon grades remain stored but hidden.

Validation: equipment model regression and new equipment migration tests passed; offline update regression and Pages packaging checks passed. Browser smoke test could not navigate because Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR; visual and end-to-end interaction checks remain pending.
