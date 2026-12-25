# Arcana Dungeon — expanded kits (0.4.42)

The Forgotten Bastion is an original dungeon. Its five expanded Arcana kits use familiar skill names and effects, with dungeon-specific numbers, puzzle interactions and solo adjustments. This is not a live-game combat calculator. Other kits are provisional.

## Controls
- Click open ground or use WASD / arrows to move; [ / ] and right-drag rotate the camera; scroll zooms. Aim with the cursor or touch.
- Use 1–7, Q (utility), 9 and - (tenth skill where present), or the skill buttons. H uses a potion. Existing custom bindings can be changed in Controls.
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
| 1 | Flash Launcher | 0.5s | 0.08s | Dual Gun attack; Gunner’s Crest grants 50 energy. |
| 2 | Bullet Barrage | 9s (variable) | 3s | Load for 0.5–3 seconds; build 60–300 energy and scale recovery with duration. |
| 3 | Calamity Cannon | 8s | 0.6s | A heavy straight shot through enemies, generating 100 energy. |
| 4 | Gunner's Crest | 10s | 0s | Spend one Energy Bullet; for four minutes compatible Dual Gun skills generate 50 energy. |
| 5 | Tracer Pod | 7s | 0.15s | Spend one cartridge to mark a target for 12s; Fatal Scope aims twice as fast against it. |
| 6 | Detonation Field | 8s | 0.3s | Spend one cartridge to place a four-second field; damages enemies each second, and assists precision aim. |
| 7 | Fatal Scope | 1.5s | 2s (variable) | First shot generates 100 energy; full aim opens re-aim, follow-ups spend 100. Tracer Pod or Detonation Field halves aim time. |
| Q | Grapple Shot | 6s | 0s | Pulls yourself toward a visible landing point, respecting gates; can remotely release a timed latch. Crest adds 50 energy. |
| 9 | Bullet Slide | 5s | 0s | Slide 24 units and fire a short line of shots. Crest adds 50 energy. |
| - | Heavy Artillery | 7s | 0.5s | Heavy hit with splash; generates 100 energy. |

## Harmonic Saint

| Key | Skill | Base cooldown | Cast | Dungeon behavior |
|---|---|---:|---:|---|
| 1 | Normal Attack | 0.65s | 0.15s | Basic wand attack for solo combat. |
| 2 | Echoes of Salvation | 9s | 0.18s | Heal 60% maximum HP if injured; at full health grant an overshield instead. |
| 3 | Hand of Restoration | 13s | 0.4s | Emergency self-heal; sends an offensive effect toward the aimed enemy. |
| Q | Blessing of Protection | 17s | 0s | Protect yourself with a temporary ward. |
| 5 | Pall of Ruination | 16s | 0.4s | Weaken enemies within the field, increasing damage taken. |
| 6 | Pulse of Purification | 9s | 0.3s | Support field heals and protects against unstable-floor hazards. Can restore compatible mechanisms. |
| 7 | Voice of Vitality | 17s | 0s | Sustains vitality over time; dungeon version heals four HP every two seconds. |
| 4 | Encore | 24s | 0s | Refresh music performance cooldowns, not Arcana healing skills. |
| 9 | March Song | 24s | 0s | Music buff increases movement speed temporarily. |
| - | Enduring Melody | 24s | 0s | Music buff with a small protective ward in the dungeon. |

## Scope of the next review
Weapon-specific loadouts, full equipment and resource systems, exact damage coefficients, duration/range tuning and party-dependent skills remain outside this prototype. Hymn of Resurrection is not given a fictitious self-revive effect in solo play. The Hermetic Harmony button is a secondary-element selector, not a new damage skill.
