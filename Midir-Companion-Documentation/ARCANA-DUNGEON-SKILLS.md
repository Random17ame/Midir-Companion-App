# Arcana Dungeon — skill and control reference

**Applies to:** Arcana Companion 0.4.75.

**Scope:** Dungeon-specific kit implementation and provisional tuning; see [current dungeon guide](features/24-ARCANA-DUNGEON.md) for progression and Exchange.

The Forgotten Bastion is an original dungeon. Its ten expanded Arcana kits use familiar skill names and effects, with dungeon-specific numbers, puzzle interactions and solo adjustments. This is not a live-game combat calculator. Sacred Guardian has received a dedicated combat refinement pass; Explosive Vanguard and the remaining kits retain provisional dungeon tuning.

## Controls
- Click open ground or use WASD / arrows to move; [ / ] and right-drag rotate the camera; scroll zooms. Aim with the cursor or touch.
- Use 1–7, Q (utility), 9, -, 0, =, R and T (additional skills where present), or the skill buttons. H uses a potion. Existing custom bindings can be changed in Controls.
- Charged abilities use the skill-specific charge and release rules; Act 7 stays at full charge until released. Space dodges and cancels a pending cast.
- E interacts with mechanisms; compatible skills can affect unlocked puzzles directly.
- Damage, ranges, cooldowns, shield values and the simplified resources are provisional.

## Alchemic Sharpshooter

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 | Magnum Shot | 0.55s | 0.1s | Strong single-target shot; pushes susceptible enemies back. |
| 3 | Ignis Plume | 5s | 0.35s | Three explosions centered on the targeted enemy; builds Fire. |
| 4 | Aqua Volley | 7s | 1.35s | Charge to narrow the fan and increase impact; repeat to release early. Builds Water. |
| 5 | Ventus Howl | 7s | 0.25s | Vacuum tunnel draws enemies toward its centerline. Can move remote puzzle mechanisms. |
| 6 | Terra Scourge | 9s | 0.6s | Earth damage follows the target, striking it and nearby enemies every three seconds. Can expose hidden panels. |
| 7 | Tri-Assault | 19s | 0.6s | Consumes three charges of two different elements; three piercing volleys, final one strongest. |
| Q | Urgent Shot | 10s | 0s | Repels the target and grants 12% archery damage for 10 seconds. |
| 9 | Golden Time | 40s | 0s | Utility: fully replenishes Alchemy Orbs. |
| - | Hermetic Harmony | 0s | 0s | Dungeon control: select the secondary element used by the Hermetic Harmony passive. |

Golden Time follows Urgent Shot in the default skill bar. The established attack keys remain unchanged; key 2 is unassigned for this kit by default. Custom skill orders and bindings remain intact.

## Elemental Knight

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 | Bash | 0.55s | 0.12s | Close on a target in melee; builds one Bash stack up to five. One stack expires every 20 seconds without Bash. |
| 7 | Instill Elements | 1s | 0s | Toggle a 12% bonus to attack damage and elemental effects. |
| 3 | Dynavolt Smash | 6s | 0.48s | Load the rectangular strike, aim and click to commit. Instill Elements empowers hits against shattered enemies. |
| 4 | Shattering Windmill | 7s | 0.32s | Load the radius and click to release a radial sweep. Instill Elements freezes susceptible enemies and damages them when ice breaks. |
| 5 | Blazing Assault Slash | 8s | 0.18s | Load and click a target; travel at fixed speed up to 1.75s. Click within the second radius while airborne to queue a traversal leap. Can force open timed mechanisms. |
| 2 | Flashing Steel | 4s | 0s | Cursor-directed damaging dash. Repeat during cooldown by spending one Bash stack without resetting recovery. |
| 6 | Dauntless Defense | 9s | 2s | Load defense, then press again to release a counter strengthened by successful blocks. |
| Q | Rage Impact | 8s | 0.4s | Expose enemies to greater melee damage for seven seconds. Breaks susceptible dungeon mechanisms. |

## Dark Diviner

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 | Thunder | 0.8s | 0.7s | Repeated sky lightning strikes hit the target and enemies within its surrounding radius. Costs mana; Seething Mana spends Dorcha. |
| 2 | Thunderblight | 11s | 0.2s | Continuous pulsing tether; automatically switches when the target dies. Press again to select another enemy without resetting duration or paying again. Afflicted enemies take more Shadow Flare damage. |
| 3 | Shadow Flare | 7s | 0.45s | Explosive magic missile damages enemies along its path; Thunderblight increases damage. Can energize mechanisms. |
| Q | Hexshroud | 8s | 0.3s | Silences susceptible enemies in a 72-unit radius; each later magic hit against them restores 0.5 Dorcha (maximum 15). |
| 5 | Render Dorcha | 6s | 0s | Converts 24 mana into five Dorcha; six during a recovery window. |
| 6 | Render Mana | 13s | 0s | Spend one Dorcha to recover 30% MP, reduce spell cost by 20% for 15 seconds and improve Render Dorcha. |
| 7 | Seething Mana | 0s | 0s | Toggle 35% spell empowerment; empowered casts consume Dorcha and build Residual Dorcha. State persists across floors and reloads. |
| 4 | Polar Vortex | 10s | 0.5s | Six-second cold field slows ordinary enemies and pulls them toward the center. Costs 14 mana. |
| 9 | Twilight Surge | 22s | 0.85s | Spend a full Residual Dorcha gauge for a powerful target-centered explosion. |

## Arsenal Gunner

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 | Flash Launcher | 0.5s | 0.08s | Spend two ordinary bullets; push the target away. Gunner’s Crest grants 50 energy. |
| 2 | Bullet Barrage | 9s (variable) | 3s | Hold to fire immediately and steer throughout the three-second maximum; generates 100 energy per second and recovers in 1–9s depending on hold duration. |
| 3 | Calamity Cannon | 8s | 0.6s | Preview a rectangular firing lane; confirm direction to fire through enemies and generate 100 energy. |
| 4 | Gunner's Crest | 10s | 0s | Spend one Energy Bullet; for four minutes compatible Dual Gun skills generate 50 energy. |
| 5 | Tracer Pod | 7s | 0.15s | Spend one cartridge to mark a target for 12s; Fatal Scope aims twice as fast against it. |
| 6 | Detonation Field | 0s | 0s | One cartridge per four-second field; maximum four active. One zone grants +10% damage taken and overlapping zones grant +30%; assists precision aim. |
| 7 | Fatal Scope | 1.5s | 2s (variable) | Select and lock an enemy; pierces foes along the shot path. First shot builds one cartridge; follow-ups spend one each, maximum five shots total. Tracer Pod or Detonation Field halves aim time. Long range permits shots through open passages. |
| Q | Grapple Shot | 6s | 0s | Spend two ordinary bullets. Travel at constant speed (2 m/s; provisional 10 dungeon units/m), immune to damage during transit and respecting gates; can remotely release a timed latch. Crest adds 50 energy. |
| 9 | Bullet Slide | 5s | 0s | Spend two ordinary bullets; slide 24 units backward and fire a short line of shots. Crest adds 50 energy. |
| - | Heavy Artillery | 7s | 0.5s | Preview a ground circle, then confirm the impact point; generates 100 energy. |

| 0 | Bullet Storm | 6s | 0.24s | Fire at nearby visible enemies, four ordinary bullets per target, up to five. Crest generates 50 energy. |
| = | Shooting Rush | 5s | 0.16s | Spend eight ordinary bullets, dash forward and knock enemies along the attack direction. Crest generates 50 energy. |
| R | Reload | 0s | 0.8s | Refill 20 ordinary bullets; does not refill Energy Bullets. Removed if Automatic Reload is acquired. |
| T | Way of the Gun | 45s | 0s | Fill the magazine, grant unlimited ordinary ammunition and +15% Dual Gun damage for 12 seconds; magazine empties afterward. |

A 20-round ordinary magazine and five gold Energy Bullets are separate resources. The ordinary segment bar is blue until five or fewer rounds remain, then red. Gunner starts each floor with a full magazine. Manual reload is blocked when the magazine is full; an insufficient magazine prevents casting ordinary Dual Gun attacks. Arcana-only energy skills remain independent of ordinary ammunition.

Automatic Reload is an Arsenal Gunner-only, one-time secret-room boon, with a 7% chance per eligible cache. It immediately refills a magazine that is empty or insufficient for a skill, including after the last round is spent, and removes manual Reload for the remainder of the expedition. It cannot be found after acquisition. It is carried between floors along with other expedition boons. The first two zones contain twenty floors; the same probability is intended to work with future floors. Bullet capacity, costs, warning threshold, Way of the Gun duration and reload time are provisional; sources used are the existing Companion rotation reference, [Nexon Dual Guns Renovation](https://www.nexon.com/mabinogi/news/19902/renovation-season-3-dual-guns-ninja-and-puppetry-talent-changes), [Arsenal Gunner update](https://www.nexon.com/mabinogi/news/33752/arcana-surefire-solutions-update), and a historical [Gunslinger guide](https://forums.mabinogi.nexon.net/discussion/639/gunslinger-guide-wip).

## Harmonic Saint

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 / enemy click | Resonant Litany | 1s | 0.1s | Seven hits on a single enemy, each successful hit heals nearby allies. |
| 2 | Echoes of Salvation | 5s | 0.18s | Load and preview the mouse-centered AoE; click or press again to confirm. Heal and overshield allies, damage enemies in the radius. |
| 3 | Hands of Restoration | 2s | 0.18s | Load, then click a living ally (including yourself). Three times Echoes' healing and overshield; strikes the nearest visible enemy to the recipient. |
| Q | Blessing of Protection | 17s | 0s | Eight seconds of complete damage and status immunity; clears active status effects. No damage. Blue shield visual. |
| 5 | Pall of Ruination | 16s | 0.4s | All enemies physically in the current room receive a 10-second vulnerability to all damage sources. No area field or direct damage. |
| 6 | Pulse of Purification | 9s | 0.3s | Heal allies and damage enemies during each pulse; retains unstable-floor protection and compatible puzzle interactions. |
| 7 | Voice of Vitality | 17s | 0s | 7.5 HP every two seconds for 25 seconds, with a visible +7.5 HUD notification even at full HP; fades out before the next tick. |

Dungeon coefficients are provisional: Echoes 20% max HP heal and 20% max HP overshield, Hands 60% each; Litany seven 3-damage hits separated by 0.12s and 2 HP healed per successful hit; Pall +15% damage taken; Pulse 6 damage per healing tick. Protection duration, targeting and the seven-hit sequence are confirmed requirements. Ally support uses the same targeting contract for the player and future recruited allies; no new allied NPC encounter system has been added.

### Expedition music boons (all Arcana)

Music performance hotkeys have been removed from HS. Secrets offer a permanent expedition bonus instead: each damage boon gives a cumulative 7% (Vivace for HS, DD and FA; Battlefield Overture for other Arcana). March Song and Enduring Melody compete for one active music slot; selecting either advances the shared music rank and can swap the active song. Provisional values per rank: +7% movement speed for March; +2 flat defense, +1 percentage point damage reduction (75% cap) and +20% passive non-HP resource recovery for Enduring. Enduring does not heal HP. Existing maximum-HP and cooldown relics remain selectable.

## Sacred Guardian — provisional
| Key | Skill | Dungeon behavior |
|---|---|---|
| 1 | Zealous Conviction | Three escalating shield attacks; build Virtue. |
| 2 | Rend Armor | 180° directional sweep, 35-unit radius, applies Broken Armor. Parry blocks ordinary hits and reduces guardian special damage by 80%; first hit grants Virtue and resets recovery. |
| 3 | Deliver Judgment | 36-unit ground shockwave; grants ten Virtue with Oath. |
| 4 | Divine Retribution | Requires 100 Virtue; 50-unit, higher-damage shockwave, refreshes active Pledge and grants Lingering Reflection. |
| 5 | Windmill | 25-unit circular sweep; 24 base damage, knockback against ordinary enemies, 5-second cooldown. |
| 6 | Rage Impact | Vulnerability and compatible puzzle interaction. |
| Q | Bash | Close in, build Bash stacks. |
| 9 | Ardent Advance | Directional advancing attack and pull; travel-dependent cooldown. |
| - | Provoke | Aimed taunt circle. |
| R | Pledge of Penance | Toggle a 15-second moving damage circle, extended by attacks and automatically recast when its 40-second base cooldown is ready. |
| T | Virtuous Oath | Toggle at a cost of 20% max HP, gain 15% max HP, prepared defenses and passive Virtue. |

Guardian’s Grace is a unique hidden-cache option available from floor 1 until selected; it heals 5% of missing HP once per completed SG attack skill, including Provoke and Ardent Advance, excluding toggles and automatic Pledge pulses. Fateweaver and Golden Magic Wool remain passive relics. The Virtue meter is a grey shield marker travelling across the health bar; at 100 Virtue it turns gold with a subtle glow.

## Explosive Vanguard — provisional
| Key | Skill | Dungeon behavior |
|---|---|---|
| 1 | Relentless Thrust | Repeated close-range stabs; reloads shells and maintains Mounted. |
| 2 | Lance Charge | Closes distance to an enemy and strikes. |
| 3 | Arc Impact | Heavy single-target slam; consumes shells and builds pressure. |
| 4 | Blast Zone | Confirm a surrounding circular explosion. |
| 5 | Drill Charge | Two independently recovering directional charges with damage along the path. |
| 6 | Dreadnought Burst | Heavy lance thrust with nearby knockback. |
| 7 | Blaze of Glory | Confirm a piercing explosion scaled by shells/pressure; consumes both, returns 15 shells. |
| Q | Lance Leap | Retreat from the aimed threat. |
| 9 | Recharge Shells | Restore shells to 30. |
| - | Lance Impact | Close-range strike, renews Mounted. |

Blue Mana Shell and orange Mana Pressure gauges are displayed vertically to the player’s right with the shell count below.

Initial values are playtest assumptions, not verified live-game coefficients: SG's damage/defense and resource gains, EV's 30-shell cap, starting 15 shells, pressure gains, cooldowns, Mounted and movement tuning. Equipment-dependent bonuses, mana upkeep, fine-grained skill ranks, Ogham and other advanced upgrade effects are not fully simulated. References: existing Companion skill and rotation entries; [Nexon Faith and Fury](https://www.nexon.com/mabinogi/news/28264/arcana-faith-and-fury-update) for core identities, [Renovation Season 8](https://www.nexon.com/mabinogi/news/44409/steam-referral) for current Sacred Guardian Oath/Virtue and subsequent adjustments. The newer base mechanics take precedence.

## Scope of the next review
Weapon-specific loadouts, full equipment and resource systems, exact damage coefficients, duration/range tuning and party-dependent skills remain outside this prototype. Hymn of Resurrection is not given a fictitious self-revive effect in solo play. The Hermetic Harmony button is a secondary-element selector, not a new damage skill.

## Expedition progression and skill upgrades

This section supersedes the previous skillbar ordering, resource recovery, and affected timings above.
- Descending retains current HP, potions, resource counters, active personal effects, remaining timer durations, and cooldowns. Retry restores the floor's entrance snapshot; reopening the checkpoint resumes its saved entry state. Target-specific animations, enemies and placed fields remain floor-local. Potions start at two, heal up to 45 HP with the prior 10-second recovery, and are consumed on use; Heart of Stone grants +15 maximum HP and +1 potion, no instant healing.
- World overhead health bars carry the Bash counter, overshield and Virtue shield, with an Oath marker. Voice recovery text appears near the overhead bar. Enemy status icons use the actual effect timers.
- SG's revised skill order and behaviors are listed above. Provoke has a 28-unit aimed circle and six-second taunt; taunted ranged/support enemies advance toward the player. Pledge extends three seconds per successful SG attack (or Oath toggle), limited to its initial duration. Fateweaver and Golden Magic Wool each have a 7% chance per secret cache to appear, once acquired they add two defense to active Oath and are not offered again. Guardian’s Grace and Pledge toggle state persist across floors, campfires and reloads. Windmill has damage, critical chance, radius and recovery relics.
- EV Lance Charge has a 300-unit visible target range, uses accelerating movement (initially slow, average 80 units/s), and hits each enemy along the traveled path once. Destination is the position selected at cast time. Drill Charge is limited to one-quarter of local room width; both charges deal damage during movement.
- AG key order: 1 Bullet Barrage, 2 Fatal Scope, 3 Calamity Cannon, 4 Heavy Artillery, 5 Detonation Field, 6 Tracer Pod, 7 Flash Launcher, Q Grapple Shot, 9 Bullet Slide, - Bullet Storm, 0 Shooting Rush, = Gunner's Crest, R Reload, T Way of the Gun. Heavy Artillery radius 36; field duration 30 seconds, maximum four; the oldest field is replaced on a fifth deployment.
- Clicking any advanced skill icon loads rather than executes it. Confirm via a world click (for mouse-operated Bullet Barrage, hold on the world and release to end). Keyboard skill bindings preserve existing behavior.
- Each secret offers exactly three choices (eligible rare relics, then a general reward and skill rewards whenever available). The selection must be confirmed. Skill rewards apply only to their named ability, stack between floors, and may add +4% damage, +2 percentage points critical chance (1.5x critical multiplier, 40% cap), +5% area radius/width, 3% shorter recovery, +5% effect or duration; some specific attacks can add 1% lifesteal, burning, or brief slow. Only implemented traits enter the pool. The global recovery relic remains until the kit-development pass is finished.

## Forbidden Alchemist, Melodic Puppeteer and Blazing Brawler

These are playable **first-pass dungeon implementations**, not a live-game damage or cooldown calculator. They use existing targeting, skill-icon loading, movement, statuses, relic confirmation and floor checkpoints. The Arcana Awakening ultimates and rune-specific variants are outside this pass (as with the preceding kits).

### Melodic Puppeteer
 
Wireless Connection is built in. Three independent attacking puppets automatically appear at their attack location and withdraw when their jobs finish. Cursor-centered targeting is the default. All ground attacks require a visible location in range; bosses resist forced displacement.
 
| Key | Skill | Dungeon behavior |
|---|---|---|
| 1 | Act 7: Climactic Crash | Press and hold the skill key to begin charging and rotate the attack with the cursor; release for optional charge damage; full rectangular area at all charge levels. Two-second puppet advance carrying ordinary enemies. |
| 2 / default enemy click | Downbeat Drop | Cursor-centered rectangular primary attack. |
| 3 | Relentless Tempo | Seven hits; follows target and continues in its death location. |
| 4 | Act 4: Rising Action | Circular push after 0.5s; 1.5s animation. |
| 5 | Act 6: Crisis | Larger circular pull after 0.5s; 2s animation. |
| 6 | Act 2: Threshold Cutter | Square, one hit per second for 3s. |
| 7 | Act 1: Inciting Incident | Instant small area attack; puppet appears for 0.5s. |
| Q | Cutting Chorus | Hits centered on every active puppet; no slot occupied. |
| 9 | Moving Performance | Relocate to the visible puppet nearest cursor, withdrawing it. |
| - | Live Wire | Large 15s zone, light damage, 50% slow and 15% amplification of other attacks inside. |
| 0 | Showstopper | Boss-oriented ultimate; overrides puppet jobs, three finale attacks, resets seven normal puppet attack cooldowns. |
 
Wire Pull and Death Mark were removed from the available kit. Numeric damage, relative sizes, and existing cooldowns remain provisional until playtesting.
 
### Universal legendary skills (0.4.58)
 
Hidden relic caches independently roll each unowned skill at probability 1 − 0.5^(1/(80 × planned caches per floor)): about 0.4323% in Zone 1, 0.1443% on floor 11, and 0.0866% on floor 20. This preserves each skill’s 50% chance of an offer by the end of floor 80 when all 1,630 caches on that route are opened. Unlocks last for the expedition and follow ordinary floor checkpoint/retry behavior. The three extra default hotkeys are U, I, O, with conflicts migrated safely. Gate 2 base timings apply: Anchor Rush 0.4s, 15.4m (77 dungeon units), no cooldown; Shadow Cloak 10s/50s cooldown and doubles movement speed instead of March Song; Shield of Trust 0.3s cast, 4.6s movement buff +38% base speed and 18s cooldown. The existing dungeon does not implement enemy knockback, so its knockback protection is not exercised yet. 
   
Right-click an Arcana skill icon to swap positions with another equipped skill; right-click its key label to rebind. Layouts persist separately per Arcana.
 
### Blazing Brawler

| Button | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| 1 | Ignite: Flurry of Fists | Ignite: Cyclone Drive | Ignite: Hammerblow |
| 2 | Charging Strike | Spinning Uppercut | Pummel |
| 3 | Focused Fist | Somersault Kick | Drop Kick |

All three buttons change together according to the shared combo stage. Any ready route can be chosen at any stage; the final stage returns to stage 1. The window is 8s between actions, with independent cooldowns per individual skill. Click on an enemy selects the first ready route; the icon buttons load the selected skill. Focused Fist charges its movement from 18 to 58 units and damage from 12 to 24 (0.6s max); Charging Strike and Focused Fist move over time and land damage on arrival, Pummel and Somersault Kick have three separate hit checks. Fury generation (Fire Within) is passive, with up to three stored Fury shown as diamonds beneath the player. Piercing Gale (4) and Earthshaker (5) spend one Fury; Radiant Storm (6) spends two. Spenders activate 10s Absolute Fury (+15% damage). Berserker's Fury (7) spends one Fury per use to increase/refresh a level for 30 base seconds. Lv1: 10% incoming reduction, 5% outgoing increase; Lv2: 30% incoming reduction, 10% outgoing increase and stun/knockback immunity. Existing duration upgrades remain. Movement bonuses are removed. Tumble (Q) travels up to 60 units away from the cursor with a three-bounce motion, then can recast once during cooldown to travel toward the visible enemy nearest the cursor within 120 units. A reset cancels the return. Counter Punch and Rage Impact are removed. Piercing Gale has a 14-unit half-width; Earthshaker radius 28 and Radiant Storm radius 18. These damaging footprints render while preparing and at impact. Drop Kick knocks ordinary enemies behind the struck target in a 26-unit, 90-degree cone; the extra enemies take no additional damage. Distances and speeds are provisional dungeon tuning.

Critical hit behavior is intentionally split:
- Provisional base 30% critical hit chance for Brawler skills, with skill-specific crit upgrades.
- The reference Link 5-style rule removes 20% of each currently cooling Ignite or combo skill's configured full recovery **per Ignite critical hit**. Any Ignite/Combo critical hit refreshes Tumble.
- The dungeon-only Fighter critical-reset relic starts at 30% **conditional on a qualifying combo critical hit**, upgrades to 50%, then increases one percentage point per rank to 100%. It refreshes Fighter combo skills and Tumble, but does not reset Ignite. First two ranks have early-cache chances and are guaranteed to be offered in the first available cache at or after floors 5 and 9 respectively, until selected. Later ranks have a 20% cache-offer chance. This is an offer guarantee, not forced acquisition.
- Fury, combo stage/window, individual recovery, timed Berserker/Absolute Fury and relic ranks carry through floor descent and retry snapshots.

### Reference and uncertainty

The internal Rotation Crafter skill notes and user-specified route layout/cadence govern the training implementation. Official references consulted: [Surefire Solutions](https://www.nexon.com/mabinogi/news/33752/arcana-surefire-solutions-update), [Martial Hearts publisher announcements](https://store.steampowered.com/news/posts/?appids=212200&enddate=1785974435&feed=steam_community_announcements), [later balance adjustments](https://www.nexon.com/mabinogi/news/44409/steam-referral), [New Awakening Part 2](https://www.nexon.com/mabinogi/news/49179/arcana-new-awakening-part-2-update). Damage, range, timings, formula mechanics, cooldown compression, critical chance and relic offer balancing remain provisional.


## Forbidden Alchemist

Confirmed dungeon rules: Water Cannon, Heat Buster, Flame Burst and Sand Burst have zero cooldown (their casts still take time). Fangs holds five charges, regenerating one per three seconds before recovery upgrades. Elemental Amplification, Elemental Wave and Compound Catalyst are always active; their hotkeys are free. Elemental Compounding (existing R binding) is a paused book with four shared slots. Select four elements and apply the formula; all Wind entries grant +5% radius each to Fangs, Carnival and Serpentcall. Water, Fire and Earth grant +5% damage per respective slot for Fangs, Carnival and Serpentcall. Formula damage/radius multiply other modifiers. Default new formula is one of each. Fangs generates 30% Water plus 5% per selected slot. Other energy gains:

| Skill | Fire | Water | Wind | Earth |
|---|---:|---:|---:|---:|
| Water Cannon | 0 | 30 | 10 | 0 |
| Heat Buster | 60 | 0 | 0 | 30 |
| Shock | 10 | 0 | 30 | 0 |
| Wind Blast | 0 | 0 | 60 | 0 |
| Sand Burst | 0 | 0 | 10 | 30 |
| Flame Burst | 60 | 0 | 0 | 0 |
| Hydra | 15 | 0 | 0 | 25 |

Energy caps at 100% per element. Carnival and Serpentcall retain at-least-one-full-orb requirement and consume all stock. Serpentcall renders one large colored head per full orb at cast, while Hydra always has four smaller elemental heads. Breath attacks affect nearby visible enemies. Fangs creates an inward-spiked ring; Carnival splashes and bubbles; Heat Buster has three successive explosions and caster recoil; Wind Blast is a swept moving disc; Flame Burst locks direction and pulses five times, with final ordinary-enemy knockback. Shock attaches to the caster or a clicked visible enemy: seven pulses starting immediately after casting, 1.5s cadence, 10.5s duration, 0.5s stun. Sand Burst is minimal damage, five-second Blind with no pursuit or attack, and cancels enemy windups.

Rewards: existing +4% damage and +5% area modifiers are inherited independently from Water Cannon damage by Fangs, Heat Buster damage/area by Carnival, and Flame Burst damage/area by Serpentcall. Flame Burst duration upgrades provide one more pulse and one extra Serpentcall breath pulse per rank. Hydra and Shock have duration/area upgrades, and Wind Blast has area upgrades. Obsolete buff-duration rewards no longer appear because the buffs are permanent; their old ranks remain stored. Previously earned recovery ranks for the newly zero-cooldown skills are retained in the save but redundant. Fangs recovery remains upgradeable. A legacy 0–3 orb checkpoint converts proportionally to percentages, and the two additional Fangs slots begin available without changing prior spent-charge count. Existing user bindings are not shifted. The formula is saved, and self Shock carries as a personal status; enemy cloaks, snakes and gusts do not cross a floor.

**Provisional dungeon tuning for playtesting:** always-on amplification ×1.10 and Catalyst ×1.12 use the prior buff magnitudes; Heat Buster retains 31 total base damage split across three explosions, 12-unit recoil and 5-unit enemy displacement per hit. Wind Blast radius 14, range 53, speed 110 (world units); all targets are hit once per traveling gust. Carnival bubbles at 0.45s intervals; Serpentcall breath interval 0.6s, base three pulses; Hydra base six seconds with one-second pulses. Shock radius 13 and target range 58; Shock and Sand Burst each use 1 base damage. Other prior combat values remain provisional. Sand Burst's confirmed five-second Blind applies to all hit enemies, including guardians, pending balance feedback. Ground effect and enemy pursuit checks retain wall collision and visibility requirements.

## Mobile console and Smart Aim

Portrait gameplay uses the full-width arena above a compact skill grid on the left and analog movement and camera sticks on the right. Landscape uses a left skill rail and right stick rail around the arena. Touch releases target the world; horizontal drag rotates without creating a click or cast. The dedicated camera stick rotates and zooms. Mouse and keyboard behavior is retained.

The Dungeon Controls menu contains the saved **Smart Aim (mobile)** checkbox (enabled by default). With Smart Aim, tapping an equipped skill selects the nearest visible enemy in range for targeted and ground attacks; directional attacks use the active joystick heading, otherwise the nearest enemy or the character's facing. Ally-targeted heals prefer the lowest relative HP eligible ally. If no enemy is available, ground/directional abilities use the facing where sensible, while targeted attacks require a valid target or compatible mechanism. Manual mode retains the load/aim/confirm flow. Holding the skill button determines early-release charge for offensive charge skills; Fatal Scope and Dauntless Defense retain their timed animations. Manually tapping the arena is still available. 
   
Mobile rendering adapts between 60 and 30 frames per second and up to 1.25x device pixel ratio, with simplified batched floor lines, reduced HUD update frequency, and same-room enemy separation lookup. Simulation time is stepped independently with bounded catch-up; these are workload reductions, not measured real-device FPS improvements.

## Skill steering

Bullet Barrage retains its tap-to-start/stop mobile interaction and three-second cap; the movement stick steers its fire instead of moving the player. The same steering operates when manually aiming on mobile. Act 7 with Smart Aim starts its charge on press, tracks the initial target while valid, and rotates around that center according to the camera-relative stick heading. Release confirms the charge; maximum charge stays ready until release. Other ground-target area skills use their existing automatic placement as the starting point, then move the indicator at up to 70 world units per second while holding the skill. Movement is temporarily reassigned to aim, and neutral input preserves the last selection. Placement obeys range, walkability and gate visibility. Anchor Rush and Moving Performance retain their existing traversal controls. Cancel, stun, pause and focus loss discard uncommitted aim.

Desktop Act 7 starts charging immediately on hotkey press at the initial cursor placement. Moving the cursor away from that anchor rotates the attack rectangle. Releasing the key commits it; full charge remains held indefinitely. The click-to-load and hold-on-arena path also supports this rotation and release behavior.

## Adaptive mobile rendering

The Bastion viewport uses flexible arena tracks, safe-area-aware height and width, size-contained joystick/skill docks and separate landscape rails. A render-only budget starts at up to 60 FPS and 1.25x pixel density, lowers density to 1.0x then 0.8x under sustained load and can fall back to 30 FPS; sustained light work restores quality. Idle scenes draw at most eight times per second. Simulation steps remain independent. Static room and gate geometry is indexed in 64-unit cells for exact collision queries, and off-screen effect drawing uses conservative bounds. Input and targeting are unchanged.

## Source references

1. [Current dungeon source](../Companion%20Files/content-bastion.js).
2. [Current dungeon guide](features/24-ARCANA-DUNGEON.md).
3. [Rotation Crafter guide](features/04-ROTATION-CRAFTER.md).
4. [Verification](VERIFICATION.md).

## Hidden mechanisms

See [the Dungeon guide](features/24-ARCANA-DUNGEON.md#the-shattered-archives-and-hidden-mechanisms) for skill-specific cache recipes across floors 1–20. These are original Dungeon puzzle mechanics, not live Mabinogi effects.
