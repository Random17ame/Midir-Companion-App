# Herb Collection and Precision Harvest

**Applies to:** Arcana Companion 0.4.63a.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Activity

- During Precision Harvest, update only changed storage counts and HUD text. Motion and lifespan presentation use transforms, with field dimensions cached per spawn. Timing, target rules and reward requirements are unchanged.

- Herb collection and timing exercises produce local collection progress and item-based reward hooks. The mini-activity is usable with touch-friendly input where supported.

## Reward integration

- Special Upgrade rewards from harvesting use random chance per newly collected herb; an interval of play does not guarantee a stone. The balances are simulated Companion inventory, not real Mabinogi items.

## Lifetime records and sprint achievements

Lifetime gathered herb totals by variety are independent of spending, refunds and other chest deposits. Previous saves initialize unknown lifetime totals from existing inventory as a lower bound. Track Huge Lucky ×20 gathering events, completed 30/60s sprints, duration-specific bests and perfect results without expired herbs or misclicks. New awards cover 5,000–100,000 total herbs, all eight varieties, sprint scores, perfect sprints, completed sprints and lucky events; existing low-tier gathering awards also use the lifetime counts. Old retained sprint history can supply a conservative lower bound.

## Herb target geometry (current)

Herb sprites in the gathering field scale to a legible 42×78 CSS-pixel frame, and the clickable button uses only a narrow 2-pixel border around the displayed sprite rather than a much larger transparent region. The random herb placement and timing mechanics are unchanged. [1] `Companion Files/styles.css`.

## Shared resource artwork

The eight gathering sprites (Base, Mana, Mandrake, Sunlight, Bloody, Poison, White and Golden) are also used in EV’s shared Storage Chest and Rune cost, spending and refund displays. All views resolve the existing herb catalog by ID and use the same local assets, including static White Herb (`white.png`) and animated Golden Herb (`golden.gif`); only the display size varies. The earlier filenames and catalog assignments were reversed relative to the intended artwork; the correction renames the original files without re-encoding them or changing herb IDs. Generic achievement symbols are not individual herb inventory icons. Gathering mechanics and stored balances are unchanged.

## Source references

1. Herb gameplay and save: [`herb-collection.js`](../../Companion%20Files/herb-collection.js).
2. Shared stone rewards: [`special-upgrade.js`](../../Companion%20Files/special-upgrade.js).
