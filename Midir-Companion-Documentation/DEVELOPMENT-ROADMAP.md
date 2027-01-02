# Development roadmap

## Current — Arcana Dungeon

0.4.92 adds run-specific weapon fragment drops, forge upgrades and nine weapon tiers. 0.4.90 refines Sacred Guardian combat, parries, skill order, Pledge and early-run sustain. 0.4.89a refreshes the Verdant Reliquary enemy artwork for greater contrast. 0.4.89 expands the dungeon to floor 30 with the Verdant Reliquary, two guardians, 130 more caches and persistent campfire/backtracking checkpoints. 0.4.88 implements three distinct attacks, three HP phases and thematic minions for each of the first four guardians. 0.4.87 introduces consolidated themed room, corridor and enemy atlases for floors 1–20, and expands guardian arenas to three times normal room area. 0.4.86 adds safe entrances, relic traders, early guardian encounters, streak-based Marks and directional attacks; balancing and device playtesting remain priorities before additional floors. 0.4.83 extends the Forgotten Bastion to floor 20 and adds a second zone, The Shattered Archives. All 40 optional secrets now use Arcana-specific skill mechanisms. 0.4.84 grows the first 20 floors to the five-room-units-per-floor rule and adds double chambers, plus 60 total cache mechanisms. 0.4.85 increases hidden room density from floor 11 onward to one per ten room units, rounded up, for 100 caches across the first twenty floors. Future floors follow the same density rule. Next: playtest all three zones, expand puzzle behaviors and build-specific rewards, balance guardian encounters, then implement floors 31–40. The remaining 70 floors and additional achievement criteria follow in stages. Next artwork batches use the same atlas specification; later guardians follow the same encounter and animation standards. No new Gate 3 training modes are planned at this point.

## Deferred — Brí Leith combat replay

0.4.76 establishes Gate 1 playback. 0.4.77 adds directional hit contacts, animated and eased movement, prominent boss health, and both Ancient Giant phases with target-specific movement, stomps, and health. 0.4.78 adds both mineral and pizza phases, Rancor barriers, Tenacious Taunt, persistent ground effects, Ignis Plume bursts, and improved sprite/UI layering. 0.4.79 extends playback to Gate 2, including all rush and Vortex windows, player HP/Deadly and Pall timing. 0.4.80 integrates the new party HP/overshield tracks and aligns the existing Gate 3 training lasers with their halos. 0.4.81 introduces Gate 3 playback with the 80%, 60% and 40% halo mechanics. 0.4.82 refines Gate 2 compact progression, persistent corruption and simulator-relative sprite scale. Next: refine ordinary boss attack choreography and the 30–25% storm and 15% green-room sequences. Other encounters may use simplified bosses and limited attacks. Replay work is deferred unless requested.

## Current — Vault equipment profiles and goals

The 0.4.93 series implemented per-talent equipment profiles, calculator imports, progression recommendations, shared goal tracking and offline equipment exports. 0.4.93n supports multiple active goals, a shared long-term robe/BME journal, and consolidated equipment icons.

## Current — Forgotten Bastion achievements

0.4.94 implements the nineteen challenges approved in the [0.4.93n audit](BASTION-ACHIEVEMENT-AUDIT-0493N.md). Existing progress is retained. The next playable zone is floors 31–40; live balance and full-run validation remain pending.

## Planned — Guardian recall (after floor 50)

- After clearing floor 50 in the current expedition, enemies on floors 51–100 may drop a Guardian Recall Seal (working name; drop rate TBD).
- A seal allows players to return to a cleared guardian arena, trigger a fresh encounter, and claim its rematch reward once. A rematch cannot duplicate original floor-clear credit, first-clear Marks, caches or weapon fragments.
- HP increases according to the total number of recalls in the expedition, not only recalls of that guardian. Exact scaling and rewards will be calibrated when deeper floors exist.
- Store the global recall number, guardian identity, pending encounter, remaining seals and unique reward claim separately from floor completion. Persist the seal spend and pending encounter atomically; retry uses the same encounter identity and scaling.
- The new guardian achievements evaluate fresh encounter evidence, so future rematches can satisfy guardian-specific conditions without replaying first-clear floor awards. Potential distinct-guardian and total-recall milestones are reserved for that implementation.
- This release does not add seals, respawns, HP scaling or floors beyond 30.
