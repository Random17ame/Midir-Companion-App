# Forgotten Bastion achievement audit — 0.4.93n

**Design review only.** No new achievement definitions are enabled. Floors 1–30 are currently implemented; additional depths are planned.

## Existing catalog and triggers

| Family | Defined | Non-planned | Trigger |
|---|---:|---:|---|
| Floor milestones | 12 | 5 | Highest floor cleared across Arcana; 1, 5, 10, 20, 30 currently. |
| Discovery | 7 | 7 | Distinct floor/room cache IDs across Arcana: 1, 5, 10, 20, 50, 100, 200. |
| Veteran | 4 | 4 | Eligible completed floor clears: 10, 25, 50, 100. |
| Arcana expeditions | 10 | 10 | All first ten individual floors cleared with specified Arcana. |
| 100-floor Arcana expeditions | 10 | 0 | Planned; no current award triggers. |
| All-kit mastery | 1 | 1 | First ten floors on each of ten Arcana. |
| All-century mastery / continuous / flawless | 3 | 0 | Planned; no continuous-run proof currently. |
| Universal skill relics | 4 | 4 | Three individual unlock flags and all three globally. |
| Build Crafter | 4 | 4 | Selected skill-specific upgrades: 1, 10, 50, 100. |
| Exchange | 5 | 5 | First purchase; 50/200/500 Marks spent; every exchange reward bought. |
| **Total** | **60** | **40** | 20 explicitly planned. |

The universal relics already roll from eligible hidden caches, at very low per-cache probabilities calibrated to roughly 50% cumulative chance per skill by floor 80. They are technically attainable within the first 30 floors, although rare. Therefore 40 are non-planned and 20 are explicitly planned. The seeded mythic schedule may offer a mythic on floors 3–35, so some expeditions have no mythic in the current playable range. No test-only grants should count.

| Existing grade | Non-planned | Planned |
|---|---:|---:|
| Achievement | 4 | 0 |
| Noble | 6 | 0 |
| Heroic | 17 | 1 |
| Legendary | 7 | 5 |
| Mythic | 6 | 14 |
| Secret | 0 | 0 |

## Blind spots and integrity

- Six guardians: Bastion Sentinel (5), Iron Castellan (10), Index Warden (15), Glass Archivist (20), Thornward Colossus (25), Hollow Regent (30). Distinct patterns, phases, and adds have no specific execution awards.
- No survival, creative defensive action, resource-limited clear, or meaningful recovery awards.
- Secrets recognize distinct cache counts, not puzzle execution. Same floor/room across different Arcana is not a new global cache.
- No class-specific mythic use, relic synergy, merchant trade, or weapon forging awards.
- Class-specific first-ten-floor completion does not measure individual combat mechanics.
- Records currently store floor clears, cleared floor IDs per Arcana, unique cache IDs, universal unlocks, upgrade count, Marks and shop purchases. History and carried state persist eligible room/puzzle completion and weapon claims. They do not contain complete combat event sequences, guardian attack outcomes, cast identities, HP loss history, potion usage or continuous expedition proof.
- Floor completion is dispatched at exit interaction, and the floorComplete flag prevents duplicate backtracking credit. finishPuzzle prevents repeat cache solving. Existing campfire persistence must be retained. Do not infer a pristine run from a legacy checkpoint with missing proof.

## Proposed universal achievements

All proposed names, grades and exact thresholds require review. Hidden candidates should be Secret rarity or use the established visibility rules as appropriate; Legendary/Mythic may remain visible if desired.

| Working title | Grade | Proposed trigger | Proof / negative condition |
|---|---|---|---|
| Read the Room | Heroic | Defeat a guardian after all three distinct attacks resolve without HP loss during the fight. | Attack identities and actual HP loss; skipped phases and interrupted attacks do not count. |
| The Final Thread | Legendary | Enter a live guardian fight above 20% HP, fall below 10% from enemy damage, then win without dying. | Real damage crossing and encounter identity; self-cost and restore do not qualify. |
| No Safety Net | Legendary | Clear a fresh floor 11+ without drinking a potion and finish above 50% HP. | Floor-attempt ID, real potion use and completion; no backtracked clear. |
| All or Nothing | Mythic | With Glass Crown equipped, defeat a guardian with no HP damage after all attacks resolve. | Actual relic equipped, attacks resolved, HP loss. Depth-gated until obtainable. |
| Embers of a Second Chance | Secret | Trigger Phoenix Feather against a guardian, then win that encounter. | Fatal hit and legitimate revival, not death/retry. Depth-gated if necessary. |
| The Forge Remembers | Heroic | Forge the highest naturally available tier for a depth, then defeat its final guardian using the weapon. | Committed forge, same expedition and weapon tier. |
| A Different Answer | Legendary | Solve two distinct cache mechanism types with class-specific skills on one floor, without incorrect attempts. | Correct method and puzzle IDs; only enable after testing accessible combinations for each Arcana. |
| A Fair Exchange | Heroic | Trade a relic rank at a merchant and then use its acquired effect while defeating a guardian. | Committed trade, effect activation and same expedition. |
| The Relic Speaks | Mythic | A class-specific mythic proc directly causes a guardian kill or prevents lethal damage. | Proc and actual outcome, not acquisition. Requires a comparable attainable path per class. |

## Proposed class challenges

These use existing kit mechanics but require bounded evidence and playtesting. All are proposals, not implemented conditions.

| Arcana | Working title | Grade | Proposed trigger / evidence |
|---|---|---|---|
| Alchemic Sharpshooter | Perfect Convergence | Legendary | Spend a fully prepared Tri-Assault, land intended elemental components on a guardian, then win the encounter. Record real charge spend and hits. |
| Dark Diviner | The Last Spark | Legendary | Finish a guardian using a cast empowered by Dorcha recovered from a hexed target during the fight. Link actual gain and spend. |
| Elemental Knight | Elemental Symphony | Legendary | Land three different elemental Arcana attacks and avoid a resolved guardian telegraph with a mobility attack before winning. |
| Harmonic Saint | Sanctuary Holds | Legendary | Absorb a guardian hit with overshield, recover from under 25% HP using real healing, then win. Overheal alone does not count. |
| Sacred Guardian | Perfect Judgment | Secret | Parry a scheduled guardian special with Rend, then land Divine Retribution while Pledge remains active in the same fight. Actual parry only. |
| Explosive Vanguard | Unstoppable Charge | Legendary | Evade a resolved guardian attack with a movement skill, then land a pressure-spending attack on the guardian. |
| Arsenal Gunner | Crossfire | Legendary | Hit a guardian inside two overlapping active Detonation Fields with an aimed dual-gun attack, then win. Check actual field position and hits. |
| Forbidden Alchemist | Fourfold Reaction | Secret | Consume all four full elements with Carnival or Serpent and defeat a guardian with its damage. Track spent elements, zone and killing pulse. |
| Melodic Puppeteer | The Show Must Go On | Legendary | Land three different puppet skill attacks while Live Wire covers the guardian, then defeat it. Count parent casts, not repeated ticks. |
| Blazing Brawler | Final Counter | Secret | Tumble-evade a guardian attack, return and land a full combo finisher, then defeat the guardian. Track actual evade, stage, hit and encounter. |

## Implementation after review

1. Use stable floor-attempt and guardian encounter identities with bounded facts: resolved pattern bitmask, actual HP damage, minimum HP, potion consumption, completed skill identifiers and class-specific flags. Death/retry starts a new attempt. A legacy checkpoint with unknown proof starts ineligible for pristine challenges.
2. Instrument successful skill effects rather than skill input. Parent cast IDs distinguish real skill use from delayed ticks. Validate the enemy/guardian and Arcana; separate HP loss, overshield, mitigated and avoided attacks.
3. Hook committed outcomes: exit interaction, actual guardian death, parry in mitigate, recovery in lose/heal, forgeAndSave, finishPuzzle, tradeRelic, successful casts and mythical procs. Persist compact proof only, use existing achievement projection and delivery once persistence succeeds.
4. Carry attempt evidence through campfire, floor history and Arcana switching. Prevent duplicate credit from backtracking, save/reload, already solved rooms, failed save, or switching classes. No unlocks from test-only grants.
5. Run positive and negative tests, including canceled casts, multi-hit duplicates, HP self-cost, skipped patterns, real vs scripted effects, failure, restore, retry, class isolation, migration, one-time celebration and trophy display. Balance across all six guardians and all ten kits before choosing final rarity. Keep continuous-100 awards planned until real continuity can be established.

## Source register

- [Application catalog, rarity and achievement projection](../Companion%20Files/app.js): bastion-prefixed definitions, achBookGradeSeries and getProgress projection.
- [Dungeon runtime](../Companion%20Files/content-bastion.js): normalizeProgress, recordFloor, normalizeArcanaProgress, finishPuzzle, guardianTick, damage, lose, interact, castArc, mitigate, mythicOffer, expeditionRecord, saveCampfire.
- [Exploration](../tests/content0486_exploration_test.js), [guardians](../tests/content0488_guardians_test.js), [campfires](../tests/content0489_campfire_test.js), [Sacred Guardian](../tests/content0490_sacred_guardian_test.js), [weapon progression](../tests/content0491_weapon_progression_test.js), [mythic relics](../tests/content0492_mythic_relic_test.js), [independent Arcana checkpoints](../tests/content0492a_arcana_checkpoints_test.js).
