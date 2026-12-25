# Arcana Dungeon — expanded kits (0.4.42)

The Forgotten Bastion is an original dungeon. Its seven expanded Arcana kits use familiar skill names and effects, with dungeon-specific numbers, puzzle interactions and solo adjustments. This is not a live-game combat calculator. Sacred Guardian and Explosive Vanguard are explicitly first-pass kits; other kits remain simplified.

## Controls
- Click open ground or use WASD / arrows to move; [ / ] and right-drag rotate the camera; scroll zooms. Aim with the cursor or touch.
- Use 1–7, Q (utility), 9, -, 0, =, R and T (additional skills where present), or the skill buttons. H uses a potion. Existing custom bindings can be changed in Controls.
- Charged abilities release at full charge or when pressed again; holding and releasing the key also works. Space dodges and cancels a pending cast.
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
| 9 | Hermetic Harmony | 0s | 0s | Dungeon control: select the secondary element used by the Hermetic Harmony passive. |
| 2 | Golden Time | 40s | 0s | Fully replenishes Alchemy Orbs. |
| Q | Urgent Shot | 10s | 0s | Repels the target and grants 12% archery damage for 10 seconds. |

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

Automatic Reload is an Arsenal Gunner-only, one-time secret-room boon, with a 7% chance per eligible cache. It immediately refills a magazine that is empty or insufficient for a skill, including after the last round is spent, and removes manual Reload for the remainder of the expedition. It cannot be found after acquisition. It is carried between floors along with other expedition boons. The current zone contains ten floors; the same probability is intended to work with future floors. Bullet capacity, costs, warning threshold, Way of the Gun duration and reload time are provisional; sources used are the existing Companion rotation reference, [Nexon Dual Guns Renovation](https://www.nexon.com/mabinogi/news/19902/renovation-season-3-dual-guns-ninja-and-puppetry-talent-changes), [Arsenal Gunner update](https://www.nexon.com/mabinogi/news/33752/arcana-surefire-solutions-update), and a historical [Gunslinger guide](https://forums.mabinogi.nexon.net/discussion/639/gunslinger-guide-wip).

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
| 1 | Bash | Close in, build Bash stacks. |
| 2 | Zealous Conviction | Three escalating shield attacks; build Virtue. |
| 3 | Rend Armor | Sweep and apply Broken Armor; timed incoming damage grants Virtue and resets recovery. |
| 4 | Deliver Judgment | Ground shockwave and Virtue gain. |
| 5 | Pledge of Penance | Moving persistent damage field, extended by other attacks; generates Virtue with Oath. |
| 6 | Provoke | Directional attack and aggression effect. |
| 7 | Divine Retribution | Requires 100 Virtue; signature blast, refreshes active Pledge and grants Lingering Reflection. |
| Q | Ardent Advance | Directional advancing attack and pull; travel-dependent cooldown. |
| 9 | Virtuous Oath | Toggle at a cost of 20% max HP, gain 15% max HP, prepared defenses and passive Virtue. |
| - | Fateweaver | Simplified defensive preparation. |
| 0 | Golden Magic Wool | Simplified defense preparation for Oath. |
| = | Rage Impact | Vulnerability and compatible puzzle interaction. |

The Virtue meter is a grey shield marker travelling across the health bar; at 100 Virtue it turns gold with a subtle glow.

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
