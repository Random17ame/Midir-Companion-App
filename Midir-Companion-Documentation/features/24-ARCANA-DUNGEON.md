# Arcana Dungeon — The Forgotten Bastion

**Applies to:** Arcana Companion 0.4.85.

**Scope:** Original dungeon simulation. Twenty playable floors across Zones 1 and 2; the remaining 80 floors across eight zones are planned. Dungeon combat values are provisional, not asserted live-game values.

## Expeditions and controls

Choose one of ten Arcana kits, explore connected rooms, solve mechanisms, discover hidden caches and defeat guardians. A cleared floor unlocks the next checkpoint; run-specific upgrades and resources carry forward through a successful descent. Restarting from floor 1 begins a new build. Desktop movement, rebinding and mouse aim coexist with mobile movement/camera sticks, touch-drag camera and optional Smart Aim. Hold charged skills to adjust their aim. For detailed skills and tuning, see [the kit reference](../ARCANA-DUNGEON-SKILLS.md).

The Alchemic Sharpshooter default bar places Golden Time after Urgent Shot (Q, then 9), before the infusion selector. Existing attack keys and saved custom layouts are preserved.

## The Shattered Archives and hidden mechanisms

Floors 11–20 introduce the second zone, with extended routes, mixed enemy encounters and guardians on floors 15 and 20. Existing guardian AI and provisional combat tuning are reused; unique boss mechanics remain planned. The floor-10 exit continues into floor 11, and a prior completed first-zone save unlocks checkpoint 11 without deleting its records.

All 100 hidden caches (two per floor in Zone 1, six to ten per floor in Zone 2) now require two individually targeted skill actions. Every Arcana has its own valid recipe, using ordinary kit skills; recipes vary by floor and branch. The active rune identifies its required skill and placement. Aim at the rune, stand on the plate for self-centered skills, or cross the rune during the indicated travel skill. Charge-required attacks must meet their charge threshold. Smart Aim targets the active rune. Ordinary interaction, damage from unrelated skills, and failed/cancelled casts do not substitute for the recipe. Mechanisms are optional, and reward rolls prioritize upgrades to the skills used to unlock them. Rare unlocks remain eligible.

| Arcana | Mechanism skills |
|---|---|
| Alchemic Sharpshooter | Ventus Howl, Aqua Volley |
| Elemental Knight | Dynavolt Smash, Shattering Windmill |
| Dark Diviner | Shadow Flare, Polar Vortex, Hexshroud |
| Harmonic Saint | Echoes of Salvation, Pulse of Purification, Voice of Vitality |
| Sacred Guardian | Rend Armor, Deliver Judgment, Provoke |
| Explosive Vanguard | Drill Charge, Blast Zone, Blaze of Glory |
| Arsenal Gunner | Calamity Cannon, Heavy Artillery, Grapple Shot |
| Forbidden Alchemist | Fangs of Stone, Flame Burst, Wind Blast |
| Melodic Puppeteer | Act 6, Act 4, Act 7 |
| Blazing Brawler | Focused Fist, Tumble |

Existing cache identities, Marks, records and carried expedition resources remain intact. A cache solved in an earlier version remains discovered in the profile, but the new mechanism must be solved in a new run.

## Room progression and double chambers

Each floor has a total room count of five times the floor number, including hidden rooms. A double room contributes two room units but is one connected playable chamber, with a larger walkable footprint. Double enemy encounters have twice the original enemy count, introduced as staggered reinforcements; double trap rooms instead have two distinct hazardous strips. Clearing a first wave cannot unlock a combat gate while other enemies remain. Double chamber weights are included in the floor selector and exploration HUD; the larger map also uses a larger marker for each double chamber.

The original floor 1–10 room positions, room IDs, and passage connections are retained. Zone 2 expands the main route and the optional branches and additional concealed offshoots. Across the twenty floors there are 1,050 room units, 788 physical chambers (including 262 doubles), and 100 optional hidden caches. New-zone encounters are populated on entry to avoid loading every enemy at once.

Floors 1–10 have two hidden rooms each. From floor 11 onward, hidden rooms make up one in ten room units, rounded up (six on floor 11, ten on floor 20 and eventually fifty on floor 100). Each additional hidden room in Zone 2 is a concealed offshoot of a former double chamber, replacing its second room unit; existing layouts, progression gates and room totals remain intact. Legendary universal skill rolls use the zone's planned caches-per-floor count so the probability of each skill being offered by the end of floor 80 remains 50% for a full-clear expedition. Previously obtained skills and cache records are unchanged.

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

The Forgotten Bastion volume tracks cleared floors 1, 5, 10 and 20, distinct secret caches (including the 50- and 100-cache milestones), lifetime floor clears, each Arcana clearing the first ten distinct floors, skill-upgrade selections and rare universal unlocks, and Exchange purchases. Shop credit uses actual successful transactions. Each Arcana's floor records remain persistent; historic global marks and treasures retain their evidence. Achievements are durable once earned.

Future floor milestones (30 through 100), additional cache totals and continuous 100-floor expeditions for each Arcana have stable IDs and Coming soon status. They do not count toward the achievable completion denominator and cannot award before implementation. Validate zone/boss clear from the actual exit gate, not the selected checkpoint; record expedition identity, start floor, consecutive floor sequence, Arcana changes and defeats before enabling continuous or flawless awards. The future cache targets are provisional and may be adapted to designed content.

The dungeon movement joystick is larger than the camera stick in both mobile orientations; the controls are sized within the dock without changing steering behavior.

## Movement and skill priority

Ordinary joystick, keyboard and click-path movement yields to preparation and casting, then resumes when the skill releases its movement lock. Melodic Puppeteer can continue moving while puppets perform attacks. Ground-target placement and held directional charge aiming still consume the mobile movement stick for steering, and Bullet Barrage and travel skills retain their intentional movement restrictions. Independent touch capture allows skill taps while the movement joystick is held.

## Source references

1. [Dungeon engine](../../Companion%20Files/content-bastion.js).
2. [Achievement evaluator and portable backup integration](../../Companion%20Files/app.js).
3. [Lazy feature providers](../../Companion%20Files/lazy-features.js).
4. [Skill reference](../ARCANA-DUNGEON-SKILLS.md).
5. [Regression test](../../tests/content0463_exchange_test.js).
