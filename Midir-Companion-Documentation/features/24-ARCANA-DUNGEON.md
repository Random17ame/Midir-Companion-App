# Arcana Dungeon — The Forgotten Bastion

**Applies to:** Arcana Companion 0.4.66.

**Scope:** Original dungeon simulation. Ten playable floors in Zone 1; remaining 90 floors across nine zones are planned. Dungeon combat values are provisional, not asserted live-game values.

## Expeditions and controls

Choose one of ten Arcana kits, explore connected rooms, solve mechanisms, discover hidden caches and defeat guardians. A cleared floor unlocks the next checkpoint; run-specific upgrades and resources carry forward through a successful descent. Restarting from floor 1 begins a new build. Desktop movement, rebinding and mouse aim coexist with mobile movement/camera sticks, touch-drag camera and optional Smart Aim. Hold charged skills to adjust their aim. For detailed skills and tuning, see [the kit reference](../ARCANA-DUNGEON-SKILLS.md).

The Alchemic Sharpshooter default bar places Golden Time after Urgent Shot (Q, then 9), before the infusion selector. Existing attack keys and saved custom layouts are preserved.

## Bastion Exchange

Earn 5 Marks per completed floor (including replays) and 3 per distinct first-time secret. Existing eligible progress grants an initial balance once: 5 times the highest recorded cleared floor, plus 3 per recorded secret. Historical Arcana-specific and repeat-clear evidence cannot be inferred. Prices and payout rates are initial balance assumptions.

| Reward | Marks |
|---|---:|
| 100 Brí Leith Training Points | 10 |
| 1,000 Ducats | 8 |
| 10 Base Herbs | 3 |
| Red Upgrade Stone | 5 |
| Blue Upgrade Stone | 5 |
| Dazzling Reforging Tool | 15 |
| EV Tower Range Ticket | 8 |

Open the Exchange from the expedition menu. Purchased rewards enter the existing simulator's inventory or wallet; neither Marks nor imported simulator items modify dungeon damage, skills, loot probability or resources. Insufficient funds or unavailable providers prevent purchases. Progress, Marks, purchases and the existing saved checkpoint and settings are included in transferable backups.

## Achievement evidence

The Forgotten Bastion volume tracks cleared floors 1, 5 and 10, distinct secret caches, lifetime floor clears, each Arcana clearing the ten distinct floors, skill-upgrade selections and rare universal unlocks, and Exchange purchases. Shop credit uses actual successful transactions. Each Arcana's floor records begin with this release; historic global marks and treasures retain their evidence. Achievements are durable once earned.

Future floor milestones (20 through 100), additional cache totals and continuous 100-floor expeditions for each Arcana have stable IDs and Coming soon status. They do not count toward the achievable completion denominator and cannot award before implementation. Validate zone/boss clear from the actual exit gate, not the selected checkpoint; record expedition identity, start floor, consecutive floor sequence, Arcana changes and defeats before enabling continuous or flawless awards. The future cache targets are provisional and may be adapted to designed content.

The dungeon movement joystick is larger than the camera stick in both mobile orientations; the controls are sized within the dock without changing steering behavior.

## Movement and skill priority

Ordinary joystick, keyboard and click-path movement yields to preparation and casting, then resumes when the skill releases its movement lock. Melodic Puppeteer can continue moving while puppets perform attacks. Ground-target placement and held directional charge aiming still consume the mobile movement stick for steering, and Bullet Barrage and travel skills retain their intentional movement restrictions. Independent touch capture allows skill taps while the movement joystick is held.

## Source references

1. [Dungeon engine](../../Companion%20Files/content-bastion.js).
2. [Achievement evaluator and portable backup integration](../../Companion%20Files/app.js).
3. [Lazy feature providers](../../Companion%20Files/lazy-features.js).
4. [Skill reference](../ARCANA-DUNGEON-SKILLS.md).
5. [Regression test](../../tests/content0463_exchange_test.js).
