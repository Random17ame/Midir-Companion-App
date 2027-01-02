# Achievement Book and personal records

**Applies to:** Arcana Companion 0.4.94b.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Book and milestones

- The Achievement Book is always accessible, with visible milestones even when advanced report tools are disabled. The Book of Heroics is embedded in the Vault and starts on the first section index; the Cover button returns to its cover. Illustrated bookmarks preview the category name on mouse hover or keyboard focus without navigating. Click or keyboard activation opens the section index; on touch, tap once for the tooltip and again on the same bookmark to open. Previous, Next, Cover and Chapter index controls remain reachable. The page-stack thickness represents reading position, not award completion; earlier bookmarks move left and the current/later bookmarks stay right.
- The Bookshelf button reveals searchable illustrated volumes by game, feature or Arcana, arranged on theme-colored shelf ledges with varied spine widths, heights and lean. Search matches the displayed or original volume name; selecting a spine opens a filtered chronicle with the same prestige chapters, page edges and bookmarks. Full book restores the complete catalog. Explicit multi-feature tags allow shared milestones to appear in every related volume without duplicating earned state or full-book totals. Undiscovered hidden entries and gated combat entries are excluded before volume construction. Only nonempty volumes are shown. Arcana volumes include associated training activities and independently awarded Arcana distinctions.
- Includes local minigame accomplishments, equipment milestones and import-backed achievements/collectibles, including gate-oriented records when the required evidence exists.

## Dungeon and shop milestones

The Forgotten Bastion volume records dungeon completion and build milestones plus external Exchange spending; Brí Leith shop awards track spending, owned appearances and gear upgrades. Planned 100-floor entries are shown as Coming soon and excluded from current completion totals. See [Dungeon guide](24-ARCANA-DUNGEON.md).

## Responsive book

Portrait pages stack in normal flow within one scroll region; header/footer and the bookmark rails stay outside it. On narrow screens cards use two columns, with touch-friendly controls. Detail selection retains scroll/focus and reveals the detail on portrait. Only the active spread (up to 12 entries) is rendered. Earned Legendary/Immortal, Mythic and Secret icons use a soft opacity pulse on a static radial gradient; reduced-motion mode retains a static glow. No external textures or page animation engine. See [verification](../VERIFICATION.md) for browser coverage and limits.

## Evidence policy

- Personal achievement credit is associated with normalized report evidence and ownership rules. Re-imports of the same recording should not duplicate lifetime credit; archive compaction preserves already-earned historical credit.
- Known single-player and multi-player subsets do not qualify for Sole Survivor or Last One Standing. Against All Odds can still be earned when at least two included non-Harmonic Saint teammates independently have the required recorded deaths. Personal achievements continue to use actual structured names and observed evidence, not masked display labels. Already banked archive credits are not retroactively revoked.
- Incomplete or ambiguous combat evidence is not silently treated as a victory, cast, death or eligible personal action.

## Recording dates

Imported reward/date projection rows are reused within a runtime and, after a successful evaluation, may be stored in a single disposable localStorage cache (`midir-companion-derived-awards-v1`, at most 32,768 JSON characters). The persisted rows contain imported reward IDs and proven recording dates (or null), not recordings, character names or earned-ledger data. At advanced startup/activation, matching SHA-256 fingerprints of the release rules, complete ordered structured reports and available comparison evidence, character, locale, banked combat facts and Oath checklist order permit reuse without re-running combat scoring or chronological date replay. Validate the row checksum, allowed IDs and dates; missing, changed, corrupt, unsupported or quota-failed caches fall back to the existing evaluator. Unavailable promised comparison evidence prevents durable reuse. Fingerprints are computed one record at a time; cold starts without a usable cache do not hash the library before the first render. The existing earned ledger and recording dates remain authoritative, and backups do not include derived results. Ordinary mode performs no imported evaluation or cache reads.

The Vault builds a Book display model at a full render. Turning pages, chapter selection, shelf filtering and selecting details update the inline book alone, reusing this model; a full Vault render refreshes it. The five Trophy Case slots showcase unique earned achievements by prestige and recency unless customized; selected details retain the three most recent entries. Existing responsive layouts, visibility and date rules remain.

Imported report milestones use the structured recording start timestamp, never the import or upgrade time. Imported combat achievements derive the earliest supported qualifying recording date from retained chronological evidence (full reports, compact facts or eligible comparison windows). Lifetime thresholds use the date of the recording that establishes the threshold; normalized scores use today's shared reference basis, not a reconstructed historical gear baseline. Undated evidence can still qualify an award but cannot prove its date. Previously banked verified dates remain banked; legacy evaluation dates are repaired where evidence survives or omitted where it does not. Archived source credits retain their recording dates separately from import dates. Local-only achievements and mixed local/report prerequisites keep local evaluation dates. [1,5]

## Persistence

- Records and compatible game progression travel in full-profile backups; browser storage alone is not durable cross-device storage.

## Achievement families

In the Vault Achievement Book, choose a bookmark and prestige chapter for direct navigation. Newly earned records are banked. Combat report achievements occupy the Combat, Damage Records and Rotation Mastery sections, gated by Secret Sauce; their bookmarks, grades, counts and page-stack space are absent in ordinary mode. General sections are Exploration & Collections, Training, Games & Challenges, Gathering & Exploration, and Equipment & Crafting. Their prestige chapters are Achievement, Noble, Heroic, Legendary, Mythic and Secret. Combat uses Frontline, Wartorn, Conqueror, Immortal, Mythic and Secret. Grade assignments are stable ID-based presentation metadata reflecting the requirements, not calculated rarity or new unlock criteria. Hidden entries appear only after discovery in the final Secret chapter of their own section; empty chapters are omitted. Grades and reading position do not affect persisted progress or the earned ledger. New local counters survive compatible profile backups. Historical counters that were never recorded are not reconstructed; current inventory, retained sprint history and saved rune attempts may supply lower bounds. Transient collection/rotation evidence must still exist when evaluated.

**Combat:** Damage Records measure actual observed encounter DPS (the same grouped personal damage and time used by the encounter viewer) and full 10/30/60-second burst windows from precise personal hits or imported comparison windows. They include critical hits and credited damage; incomplete short attempts cannot qualify as encounter records. Rotation Mastery uses the existing critical-neutral normalized Recorded Peak and Cooldown Aware scores / duration, with the existing precise boss-hit, Time Shift and Bachram rules. Global and class-specific awards are independent. Each Arcana has the same 17 DPS milestones through 4,000,000 DPS; overall awards continue through 10,000,000 DPS. The cap affects award thresholds only, not recorded scores. Normalized mode awards use the highest qualifying eligible duration; actual burst has separate duration ladders. Existing normalized IDs and unlocks are preserved. Reliable encounter-exclusive skills are required for Arcana-specific combat awards; a session label alone is insufficient. Additional distinctions recognize verified clears and at least 10% improvement in comparable chronological cooldown-aware rotations.

Hidden reversal awards require a strictly earlier high record and a later positive low record for the same selected character, class, measurement and duration, with independent recording identity. Low eligibility requires a verified spawn and clear and all-target scope; comparison-only windows and missing evidence are excluded. All Arcana, including Harmonic Saint and Sacred Guardian, have identical eligibility. The normal first-install distinction evaluation covers existing recordings; already-earned awards and historical peaks remain intact. Deleted or compacted evidence can qualify only where sufficient facts survive. Receipts store the observed value, date, class, context, source identity and measurement; the high prerequisite is retained separately. Older awards with missing proof remain unlocked without fabricated values.

The import-driven distinction ledger stores processed revisions, compact lifetime peaks, reversal pairs and the most recent normalized projection key per character. Raw processing is incremental and commits batches of up to eight records; changed evidence can still require a full bounded normalized projection. In-progress work resumes from saved revision stamps at startup. Archived/deleted evidence does not revoke earned awards or saved peaks. Arcana pages render grouped earned medals and their detail dialogs from the ledger without scoring. Training medals remain visible in ordinary mode. A worker-unavailable portable launch can process raw records; normalized receipts are saved when the legacy projection is available, not by running a new synchronous scorer on page visit. Older compact archives cannot reconstruct missing precise observations.

**Music:** conditions 680 and 192 are equivalent alternatives; use union coverage. Boss Pall 803 must be timed on the same target that received personal damage; aggregate uptime cannot prove overlap. Time Shift 487 must be player-attributed. Uptime needs a verified spawn and clear. Recipient strength needs explicit numeric coverage, not performer identity. No caster-specific Maestro award until evidence establishes caster and magnitude; full-report numerical strength is not assumed from undocumented keys.

**Oath:** confirmed self-reported profile values are intentionally accepted. Efficiency requires a prior confirmed profile and later update with preparation and gear held fixed; one or two previously necessary selected steps must become redundant while retaining all modeled caps.

### Achievement catalog — expansion group

**Bandit Hunt**

- **Beyond Camp** — Discover 1 unique regions beyond Camp in one hunt.
- **Wanderer** — Discover 5 unique regions beyond Camp in one hunt.
- **Trailblazer** — Discover 10 unique regions beyond Camp in one hunt.
- **Beyond the Horizon** — Discover 25 unique regions beyond Camp in one hunt.
- **The Long Road** — Discover 50 unique regions beyond Camp in one hunt.
- **Cartographer** — Discover 100 regions across all hunts (no revisits).
- **World Atlas** — Discover 250 regions across all hunts (no revisits).
- **Roads Untraveled** — Discover 500 regions across all hunts (no revisits).
- **No Stone Unturned** — Fully resolve all 25 locations in one region without stolen or failed tiles.
- **Thorough Explorer** — Fully resolve five regions in one hunt.
- **Safe Travels** — Discover ten regions beyond Camp without a failed encounter.
- **There and Back Again** — Discover ten regions beyond Camp and return to Camp.

**Herb Collection**

- **Herbalist · 5,000** — Gather 5,000 herbs over your lifetime, regardless of spending.
- **Herbalist · 10,000** — Gather 10,000 herbs over your lifetime, regardless of spending.
- **Herbalist · 25,000** — Gather 25,000 herbs over your lifetime, regardless of spending.
- **Herbalist · 50,000** — Gather 50,000 herbs over your lifetime, regardless of spending.
- **Herbalist · 100,000** — Gather 100,000 herbs over your lifetime, regardless of spending.
- **Every Leaf · 1** — Gather at least 1 of each of the eight herb types.
- **Every Leaf · 25** — Gather at least 25 of each of the eight herb types.
- **Every Leaf · 100** — Gather at least 100 of each of the eight herb types.
- **Every Leaf · 500** — Gather at least 500 of each of the eight herb types.
- **Every Leaf · 1000** — Gather at least 1000 of each of the eight herb types.
- **Harvest 30s · 25** — Pick 25 herbs in one completed 30-second Precision Harvest sprint.
- **Harvest 30s · 40** — Pick 40 herbs in one completed 30-second Precision Harvest sprint.
- **Harvest 30s · 60** — Pick 60 herbs in one completed 30-second Precision Harvest sprint.
- **Harvest 30s · 80** — Pick 80 herbs in one completed 30-second Precision Harvest sprint.
- **Harvest 30s · 100** — Pick 100 herbs in one completed 30-second Precision Harvest sprint.
- **Harvest 60s · 50** — Pick 50 herbs in one completed 60-second Precision Harvest sprint.
- **Harvest 60s · 75** — Pick 75 herbs in one completed 60-second Precision Harvest sprint.
- **Harvest 60s · 100** — Pick 100 herbs in one completed 60-second Precision Harvest sprint.
- **Harvest 60s · 150** — Pick 150 herbs in one completed 60-second Precision Harvest sprint.
- **Harvest 60s · 200** — Pick 200 herbs in one completed 60-second Precision Harvest sprint.
- **Perfect Harvest · 30s** — Finish a 30-second sprint with 20 or more picks, zero misses and zero expirations.
- **Perfect Harvest · 60s** — Finish a 60-second sprint with 40 or more picks, zero misses and zero expirations.
- **Field Regular · 10** — Complete 10 Precision Harvest sprints.
- **Field Regular · 50** — Complete 50 Precision Harvest sprints.
- **Field Regular · 100** — Complete 100 Precision Harvest sprints.
- **Huge Lucky Harvest · 1** — Find 1 Huge Lucky ×20 harvests.
- **Huge Lucky Harvest · 10** — Find 10 Huge Lucky ×20 harvests.
- **Huge Lucky Harvest · 50** — Find 50 Huge Lucky ×20 harvests.

**Ogham**

- **Rune Apprentice** — Successfully perform a simulated Rune reroll.
- **Rune Collector** — Keep ten simulated Runes.
- **Ancient Alphabet** — Keep all 26 distinct simulated Rune words.
- **Masterwork** — Roll three maximum-level effects on a simulated Masterwork Rune.
- **Runic Resonance** — Equip an active Rune synergy using only simulated Runes.
- **Fully Inscribed** — Fill five unlocked sockets for one Arcana with simulated Runes.
- **Rune Master** — Fill five unlocked sockets for all ten Arcana with simulated Runes.
- **Practice Makes Perfect** — Perform 100 successful simulated Rune rerolls.
- **Nothing Goes to Waste** — Disassemble a simulated Rune and recover materials.
- **Master Recycler** — Recover the maximum 10% disassembly refund.
- **Runic Persistence · 500** — Perform 500 successful simulated Rune rerolls.
- **Runic Persistence · 1,000** — Perform 1,000 successful simulated Rune rerolls.
- **Runic Persistence · 5,000** — Perform 5,000 successful simulated Rune rerolls.

**Sacred Guardian Oath**

- **Oath · Maximum HP 50%** — Reach 50% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Maximum HP 75%** — Reach 75% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Maximum HP 100%** — Reach 100% of the Maximum HP Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Defense 50%** — Reach 50% of the Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Defense 75%** — Reach 75% of the Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Defense 100%** — Reach 100% of the Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Protection 50%** — Reach 50% of the Protection Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Protection 75%** — Reach 75% of the Protection Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Protection 100%** — Reach 100% of the Protection Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Defense 50%** — Reach 50% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Defense 75%** — Reach 75% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Defense 100%** — Reach 100% of the Magic Defense Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Protection 50%** — Reach 50% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Protection 75%** — Reach 75% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.
- **Oath · Magic Protection 100%** — Reach 100% of the Magic Protection Oath cap from confirmed self-reported stats without added preparation.
- **Virtuous Perfection** — Reach all five modeled Oath caps with your confirmed profile and selected preparation.
- **Born Ready** — Reach all five Oath caps before preparation.
- **One Less Thing** — After confirming an updated profile, newly make one selected preparation step redundant while keeping all five caps.
- **Two Less Things** — After confirming an updated profile, newly make two selected preparation steps jointly redundant while keeping all five caps.
- **Oath Profile · Strength 2,450** — Confirm self-reported Strength of at least 2,450 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Strength 2,750** — Confirm self-reported Strength of at least 2,750 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Will 2,450** — Confirm self-reported Will of at least 2,450 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Will 2,750** — Confirm self-reported Will of at least 2,750 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Intelligence 2,450** — Confirm self-reported Intelligence of at least 2,450 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Intelligence 2,750** — Confirm self-reported Intelligence of at least 2,750 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Dexterity 2,450** — Confirm self-reported Dexterity of at least 2,450 in the Oath Workshop (modeled breakpoint).
- **Oath Profile · Dexterity 2,750** — Confirm self-reported Dexterity of at least 2,750 in the Oath Workshop (modeled breakpoint).

**Vertrag Survival**

- **Giant Footwork · 25** — Avoid 25 stomps in Vertrag Survival.
- **Giant Footwork · 100** — Avoid 100 stomps in Vertrag Survival.
- **Giant Footwork · 500** — Avoid 500 stomps in Vertrag Survival.
- **Giant Footwork · 1000** — Avoid 1000 stomps in Vertrag Survival.
- **Untouched · 1** — Complete 1 perfect Vertrag Survival runs.
- **Untouched · 5** — Complete 5 perfect Vertrag Survival runs.
- **Untouched · 25** — Complete 25 perfect Vertrag Survival runs.
- **Four Giants · 60s** — Survive 60 seconds in Endless Survival with four active giants.
- **Four Giants · 120s** — Survive 120 seconds in Endless Survival with four active giants.
- **Four Giants · 180s** — Survive 180 seconds in Endless Survival with four active giants.
- **Against the Giants** — Clear a Vertrag time trial with four active giants.

**Rotation Highlights**

DPS thresholds in **each** of Recorded Peak and Cooldown Aware: 30k, 42k, 60k, 69k, 90k, 180k, 300k, 420k, 500k, 666k, 700k, 900k, 1m, 1.21m, 1.337m, 3m, 5m, 6.9m, 7m, 9m, 10m. Feth Fiada names commemorate historical 30k zombie HP and six-zombie hallway (180k combined HP); they are DPS milestones, not a claim that actual dungeon DPS requirements matched those values.

- **By the Book** — Establish a cooldown-aware 10-second Rotation Highlight.
- **Sustained Pressure** — Establish a cooldown-aware 30-second Rotation Highlight.
- **Clockwork Rotation** — Establish a cooldown-aware 60-second Rotation Highlight.
- **Power in Motion** — Establish Recorded Peaks in all three durations for one Arcana.
- **Perfect Execution** — Reach at least 95% of Recorded Peak in a matching cooldown-aware duration and Arcana, on the same current baseline.
- **Arcana Adept** — Establish cooldown-aware highlights in three Arcana.
- **Arcana Specialist** — Establish all three cooldown-aware durations in five Arcana.
- **Master of the Arcana** — Establish all three cooldown-aware durations in all ten Arcana.
- **Refined Technique** — Improve a prior cooldown-aware personal record by at least 10% in the same Arcana and duration using one shared damage baseline.

**Combat coordination**

- **Borrowed Time** — Deal boss damage during your recorded Time Shift.
- **Moment of Ruination** — Deal boss damage during the target’s Pall of Ruination.
- **Perfect Timing** — Deal boss damage during overlapping Time Shift and Pall of Ruination.
- **In Perfect Harmony** — Deal boss damage within at least five continuous seconds of overlapping Time Shift and Pall of Ruination.
- **Time and Ruin** — Deal boss damage within at least ten continuous seconds of overlapping Time Shift and Pall of Ruination.
- **Not a Second Wasted** — Cover a complete observed Pall of Ruination interval with your Time Shift and deal boss damage during it.
- **Coordinated Assault** — Damage the boss during overlapping Time Shift and Pall in ten separate encounters.
- **Grand Crescendo** — Establish a recorded ten-second peak wholly inside overlapping Time Shift and Pall on a boss.
- **Symphony of Destruction** — Deal boss damage under Battlefield Overture or Vivace, Time Shift and Pall of Ruination simultaneously.

**Music**

- **The Show Must Go On** — Receive Battlefield Overture or Vivace for at least 97% of a verified boss clear.
- **Never Miss a Beat** — Receive Battlefield Overture or Vivace continuously throughout a verified boss clear.
- **Well Orchestrated** — Receive Battlefield Overture or Vivace together with March Song for five continuous minutes.
- **Music to My Ears** — Receive a documented 50% or stronger Battlefield Overture or Vivace damage buff.
- **Inspiring Performance** — Receive a documented 70% or stronger Battlefield Overture or Vivace damage buff.
- **Legendary Performance** — Receive a documented 90% or stronger Battlefield Overture or Vivace damage buff.
- **Beyond the Encore** — Receive a documented 100% or stronger Battlefield Overture or Vivace damage buff.

## Mastery and coordination

- Raw individual boss damage is measured within a **single** Time Shift (487) or Pall (803) application, or their intersection, including critical and passive hits. Separate touching applications are not merged for these ladders. Partial comparison evidence can prove a lower bound for Time Shift with a single known boss target; aggregate Pall uptime cannot prove damage during Pall. No extrapolation.
- Party Pall and party combined achievements count only a shared target/application in a full-player report, and require the tracked player's participation in the relevant window. For combined damage, each hit must also lie inside its own attacker's Time Shift. Independent leaderboard windows never combine.
- Tuan (1124): full-session recipient music conditions 680 (Overture), 192 (Vivace) and 193 (March Song) with the exact metadata token `MCABTE:b:true` establish an observed extension. Marker evidence takes precedence over duration; early replacement or a recording ending does not invalidate it. A marked interval starting at recording time zero is not a newly observed renewal. Duration awards still require the actual observed duration (clipped to the report end), not nominal duration. Without the marker, retain the conservative same-ID adjacent-interval pattern (1s adjacency, approximately triple duration within 4s, original at least 10s, Tuan active at expiry, neither interval clipped). A false, malformed or contradictory MCABTE marker rejects renewal outright (no duration fallback). In the marker-absent fallback, caster changes, explicit incompatible reasons and nearby relevant caster performances reject the inference. Distinct extensions deduplicate by recording, recipient, condition and onset; dual-category achievements require both onsets in the same encounter. The caster ID is retained as attribution, not credited as the recipient. Compact archives preserve per-recipient renewal and dual-encounter facts, including unfinished lifetime counts; already compacted older reports without facts require the original export to recover evidence. No leaderboard export can establish Tuan renewal in this release.
- Negative-condition achievements require explicit `companion.players[].conditionCoverage` rows `{start,end,complete:true}` in session-relative seconds, with an observed clear, boss participation and bounded HP phase windows where applicable. This is a proposed producer contract, not an existing confirmed exporter field. Missing/partial coverage and unknown condition rows cannot establish absence. G1 70/25%, G2 50%, G3 80/40% reuse the existing HP phase definitions. Multi-gate achievements require one report; dual phase awards require the same gate attempt.
- Pig Pursuit now tracks lifetime completed runs, obstacle dodges, loot bags and best Hard survival independently of its 12 recent-run display. Legacy records establish only retained lower bounds. Carrot is a steering control, not a collectible. Survival descriptions say **at least**.
- Cutting Chorus achievements count naturally completed 60s sessions, not early Stop or navigation. AS and AG frame statistics are separate; strikes, spares and consecutive clears are recorded when advancing the frame, and the AG chain requires a propagated field connection. Vertrag records untouched four-giant trial clears separately. New counters travel with compatible profile backups.
- Cross-game mastery uses concrete recorded milestones in ten challenges (Theta, Crom Invaders, Tower Range, Pig, Bandit, Herbs, Cutting Chorus, Vertrag, AS frames, AG frames), not page visits. Completionist uses only non-meta local entries; collection awards exclude meta awards from their own counts and stop at 425 (698 non-meta definitions across both modes, including discovered-only entries; 459 ordinary non-meta local definitions are used for local completion percentages). All local achievements are accessible without Secret Sauce.

### Achievement catalog — mastery and coordination group (126)

- **Finding the Beat** — Finish a full Cutting Chorus session.
- **Cutting Edge** — Hit 10 Cutting Chorus notes in one full session.
- **In Rhythm** — Achieve 90% accuracy in a full rhythm session.
- **Virtuoso** — Achieve 95% accuracy in a full rhythm session.
- **Perfect Performance** — Finish a full rhythm session without missing a note.
- **Don’t Stop Me Now** — Reach a 50-note combo in a full session.
- **Master of Puppets** — Complete Hard mode without missing a note.
- **Pulling the Strings** — Complete 100 full rhythm sessions.
- **Strike!** — Clear a frame in one shot.
- **Spare** — Clear a frame in exactly two shots.
- **Turkey** — Clear three consecutive frames in one shot each.
- **Clean Sheet** — Clear all ten regular frames in one game.
- **Going to Eleven** — Unlock the eleventh bonus frame.
- **Perfect Game** — Clear all ten regular frames in one shot each.
- **Chain Reaction** — Clear ten targets using one AG field-chain attack.
- **Crossfire Champion** — Complete perfect games in both AS and AG.
- **When Pigs Fly** — Survive 120 seconds in Pig Pursuit.
- **Hog Wild** — Survive 180 seconds in Pig Pursuit.
- **Road Hog** — Survive 60 seconds on Hard mode.
- **Mission Imporkable** — Survive 120 seconds on Hard mode.
- **The Fast and the Furriest** — Survive 180 seconds on Hard mode.
- **Goodie Connoisseur** — Collect 100 loot bags in completed Pig Pursuit runs.
- **Bringing Home the Bacon** — Dodge 1,000 obstacles in completed runs.
- **Rhythm Nation** — Complete Theta Containment and a perfect Cutting Chorus session.
- **Bullet Heaven** — Clear Crom Bás Invaders and reach Tower Range Lab wave 50.
- **Aim for Perfection** — Defeat all Crom Bás boss variants and complete perfect AS Frame Bowling.
- **Unbreakable** — Cap all five Oath contributions and complete an untouched four-giant trial.
- **The Great Outdoors** — Gather 10,000 herbs, discover 100 Bandit regions and survive 120 seconds in Pig Pursuit.
- **From Farm to Forge** — Gather 25,000 herbs and perform 500 reforges.
- **Botanical Alchemy** — Gather 500 of every herb type and perform 500 Rune rerolls.
- **The Industrial Revolution** — Reach Erg S50, Special Upgrade Step 8 and three Limit Break reforges.
- **Fully Equipped** — Complete a simulated five-Rune loadout, reach S50 and roll a Limit Break.
- **Self-Made Millionaire** — Earn a million ducats and a billion simulated auction gold.
- **Jack of All Trades** — Earn a performance milestone in each of the ten tracked minigame challenges.
- **Master of All Trades** — Earn advanced performance milestones in all ten tracked minigame challenges.
- **Completionist I** — Earn 50% of non-meta local achievements.
- **Completionist II** — Earn 75% of non-meta local achievements.
- **The Collector** — Collect 150 different non-meta achievements.
- **Professional Overachiever** — Collect 200 different non-meta achievements.
- **Certified Milletian** — Collect 250 different non-meta achievements.
- **Living Legend** — Collect 300 different non-meta achievements.
- **Touch Grass** — Collect 400 different non-meta achievements.
- **Eternally Accomplished** — Collect 425 different non-meta achievements.
- **Time Well Spent** — Deal 1 million recorded boss damage during one Time Shift window.
- **Second Chances** — Deal 3 million recorded boss damage during one Time Shift window.
- **Against the Clock** — Deal 5 million recorded boss damage during one Time Shift window.
- **Time Bandit** — Deal 10 million recorded boss damage during one Time Shift window.
- **Temporal Terror** — Deal 20 million recorded boss damage during one Time Shift window.
- **Time Lord** — Deal 30 million recorded boss damage during one Time Shift window.
- **Breaking the Timeline** — Deal 50 million recorded boss damage during one Time Shift window.
- **Nice Timing** — Deal 69 million recorded boss damage during one Time Shift window.
- **Temporal Collapse** — Deal 70 million recorded boss damage during one Time Shift window.
- **Beyond Time** — Deal 90 million recorded boss damage during one Time Shift window.
- **Time Is an Illusion** — Deal 100 million recorded boss damage during one Time Shift window.
- **Timeline Annihilator** — Deal 150 million recorded boss damage during one Time Shift window.
- **Doctor Who?** — Deal 200 million recorded boss damage during one Time Shift window.
- **Taste of Ruin** — Deal 1 million recorded boss damage during one Pall of Ruination window.
- **A Little Destruction** — Deal 3 million recorded boss damage during one Pall of Ruination window.
- **Cracks in the Armor** — Deal 5 million recorded boss damage during one Pall of Ruination window.
- **Ruinous Intent** — Deal 10 million recorded boss damage during one Pall of Ruination window.
- **Harbinger of Ruin** — Deal 20 million recorded boss damage during one Pall of Ruination window.
- **Utter Devastation** — Deal 30 million recorded boss damage during one Pall of Ruination window.
- **Agent of Ruination** — Deal 50 million recorded boss damage during one Pall of Ruination window.
- **Nice and Ruined** — Deal 69 million recorded boss damage during one Pall of Ruination window.
- **World Breaker** — Deal 70 million recorded boss damage during one Pall of Ruination window.
- **Total Ruination** — Deal 90 million recorded boss damage during one Pall of Ruination window.
- **No Mercy** — Deal 100 million recorded boss damage during one Pall of Ruination window.
- **Beyond Ruination** — Deal 150 million recorded boss damage during one Pall of Ruination window.
- **Absolute Destruction** — Deal 200 million recorded boss damage during one Pall of Ruination window.
- **Synchronized** — Deal 1 million recorded boss damage during one Time Shift & Pall overlap window.
- **A Coordinated Strike** — Deal 3 million recorded boss damage during one Time Shift & Pall overlap window.
- **Deadly Duo** — Deal 5 million recorded boss damage during one Time Shift & Pall overlap window.
- **Perfect Opportunity** — Deal 10 million recorded boss damage during one Time Shift & Pall overlap window.
- **Beautiful Disaster** — Deal 20 million recorded boss damage during one Time Shift & Pall overlap window.
- **Borrowed Destruction** — Deal 30 million recorded boss damage during one Time Shift & Pall overlap window.
- **Cataclysm** — Deal 50 million recorded boss damage during one Time Shift & Pall overlap window.
- **Nice Synergy** — Deal 69 million recorded boss damage during one Time Shift & Pall overlap window.
- **Convergence** — Deal 70 million recorded boss damage during one Time Shift & Pall overlap window.
- **Apocalypse** — Deal 90 million recorded boss damage during one Time Shift & Pall overlap window.
- **The End of Everything** — Deal 100 million recorded boss damage during one Time Shift & Pall overlap window.
- **Reality Check** — Deal 150 million recorded boss damage during one Time Shift & Pall overlap window.
- **Universe Reset** — Deal 200 million recorded boss damage during one Time Shift & Pall overlap window.
- **Party Pall of Ruination · 50M** — With a full-party report, deal 50 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 100M** — With a full-party report, deal 100 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 200M** — With a full-party report, deal 200 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 300M** — With a full-party report, deal 300 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 500M** — With a full-party report, deal 500 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 700M** — With a full-party report, deal 700 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 900M** — With a full-party report, deal 900 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 1000M** — With a full-party report, deal 1000 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 1500M** — With a full-party report, deal 1500 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall of Ruination · 2000M** — With a full-party report, deal 2000 million combined observed boss damage in one Pall of Ruination window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 50M** — With a full-party report, deal 50 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 100M** — With a full-party report, deal 100 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 200M** — With a full-party report, deal 200 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 300M** — With a full-party report, deal 300 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 500M** — With a full-party report, deal 500 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 700M** — With a full-party report, deal 700 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 900M** — With a full-party report, deal 900 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 1000M** — With a full-party report, deal 1000 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 1500M** — With a full-party report, deal 1500 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Party Pall with each attacker’s own Time Shift active · 2000M** — With a full-party report, deal 2000 million combined observed boss damage in one Pall with each attacker’s own Time Shift active window; participate personally.
- **Encore!** — Receive an observed Tuan extension of Overture or Vivace in a session report.
- **The Long March** — Receive an observed Tuan extension of March Song in a session report.
- **Triple Duration** — Receive an observed Tuan music extension (explicit marker or qualifying duration pattern).
- **Double Encore** — Observe both categories of Tuan renewal in one encounter.
- **The Show Never Ends** — Observe ten qualifying Tuan renewals.
- **Tuan and Only** — Observe fifty qualifying Tuan renewals.
- **Extended Play** — Observe a qualifying renewed damage music buff lasting 5 minutes.
- **Eternal Symphony** — Observe a qualifying renewed damage music buff lasting 10 minutes.
- **A March to Remember** — Observe a qualifying renewed March Song lasting 10 minutes.
- **Tour Manager** — Observe both categories of Tuan renewal in 25 separate encounters.
- **Walking with Giants** — Clear Gate 1 after an observed 70% phase without March Song.
- **Heavy Footsteps** — Clear Gate 1 after an observed 25% phase without March Song.
- **Walk, Don’t Run** — Clear Gate 2 after an observed 50% phase without March Song.
- **Taking It Slow** — Clear Gate 3 after an observed 80% phase without March Song.
- **Halo on Foot** — Clear Gate 3 after an observed 40% phase without March Song.
- **No Giant Steps** — Clear Gate 1 with neither HP phase covered by March Song.
- **Slow and Steady** — Clear Gate 3 with neither HP phase covered by March Song.
- **Where’s the Bard?** — Clear all five observed Bri Leith HP phases without March Song in one report.
- **A Casual Stroll** — Clear Gate 2 without March Song throughout the observed encounter.
- **Unaccompanied** — Clear a boss without Overture or Vivace with complete condition observation.
- **Musical Silence** — Clear a boss without Overture, Vivace or March Song with complete condition observation.
- **The Scenic Route** — Clear all three Bri Leith gates without March Song in one report.
- **Walking Simulator** — Clear ten distinct observed Gate 2 50% phases without March Song.
- **Against the Current** — Survive an observed Gate 2 50% phase without March Song or a recorded death, then clear.

## Secrets and mastery

Developer catalog (spoilers): 828 definitions in the static catalog, of which 623 are local and 205 require advanced mode. A fresh ordinary-mode profile displays 581 entries, including 25 planned Bastion achievements; this is not a fixed lifetime total. The 39 hidden local definitions appear only after earning them. The four discovery stages require 1/4/12/16 hidden awards; later stages appear after the preceding stage is banked. Chapter pages contain up to 12 entries, with direct chapter/part selection. Secret Sauce off removes report-dependent entries, their chapter navigation, recent awards and qualifying counts without deleting earned records. Local chapter completion and 50%/75% completion exclude hidden, planned and meta definitions even after discovery. Collection-count awards exclude meta awards but can count banked hidden entries; ordinary-mode thresholds that exceed the available eligible pool are hidden. These are different denominators, not interchangeable totals.

- Tower minimalist: clear wave 10 with at most three concurrent towers throughout the wave; single-tower and all-map milestones require actual wave clears. Crom Magnum Opus checks damage to the boss's HP; required Glas elemental mechanic targets do not invalidate the attempt. Budget and untouched-cycle awards require a full 50-wave cycle.
- Sandbox practice: Rotation Crafter and Rate Isn't a Lie no longer force a session duration; Begin/Finish remain inside the activity. Crafter tracks accepted skill actions and completed nonempty practice sessions, not accuracy or a win/fail state. Active practice counts inter-action gaps of 15 seconds or less.
- Gear milestones count meaningful distinct saved music configurations, not instrument names. Modeled damage music, March Song, Enduring Melody and healing breakpoints are self-reported calculator accomplishments. Academy missing-debuff answers are credited only on the first reveal, with every missing group covered and no irrelevant choices; reviewing lessons is separate from correctness.
- Single-impact awards use raw base skill hit plus individually attributable Redoubled Offensive (at least twice the base damage) and Stardust Flare/Blast. Same actor and target, preceding 1000 ms, unique corroborated candidate, no duplicated proc type per parent. Ratios are learned separately per player and proc type from at least three independent parents in the analyzed encounter or comparison, using 0.001 ratio buckets and rounding tolerance of max(1.5 damage, 0.02% of proc damage). Supported ratios must have at least a quarter of the strongest ratio’s support; multiple progression/gear ratios can coexist. RO may fall back to a unique parent with at least 2× damage (within rounding tolerance). No fixed 48% Flare or exact 2× RO is required. Uncertain procs are excluded from this milestone, not deleted from reports. Veil and unidentified/pet hits are not used as triggering hits. Rotation Highlights and existing burst totals are unaffected.
- SG checklist proxy: personal actor-attributed Fateweaver 58011, Virtuous Oath 59088 or condition 1179 in an encounter identified as Sacred Guardian by exclusive skills, or in the preceding preparation interval (up to 300 seconds, not extending before the prior encounter ends). Ordered Fateweaver then Oath gives a stronger milestone. Invisible steps remain unknown, including Golden Wool, doll bags and Echostones.
- Lifetime combat facts use tracked player and recording identity, with per-recording maxima across copies, persisted for future compaction. Only complete, participating four-player recordings qualify for roster/full-run party milestones. Older compact archives cannot reconstruct lost evidence.

### Developer catalog (spoilers)

The following is a developer reference, not the player-facing list. Unrevealed secrets must never be included in player-facing totals or navigation.

| ID | Name | Requirement |
|---|---|---|
| secret-bandit-recovery | Task Failed Successfully | After a failed encounter, fully resolve a different Bandit region. |
| secret-rune-roll | Just One More Roll | Reroll a single simulated Rune 100 times. |
| secret-rune-spend | Financially Irresponsible | Spend one billion gold rerolling one simulated Rune. |
| secret-upgrade-fails | The House Always Wins | Fail 20 consecutive Special Upgrades. |
| secret-upgrade-recover | Gambler’s Fallacy | Succeed at a Special Upgrade after ten consecutive failures. |
| secret-herb-lucky | What Are the Odds? | Gather two Huge Lucky harvests consecutively. |
| secret-rune-replace | Suffering from Success | Reroll a Masterwork Rune that already has three maximum-level effects, changing its effects. |
| secret-frame-clutch | Calculated. | Clear all ten regular frames with the final target defeated on the third shot of frame ten. |
| secret-theta-recover | Panic at the Disco | Recover from four overheat stacks and complete a Theta protocol. |
| secret-pig-clean | The Floor Is Lava | Complete a Pig Pursuit run lasting at least 60 seconds without touching an obstacle. |
| secret-bandit-loss | I Meant to Do That | Lose carried ducats in a hunt and still finish with a new personal earnings record. |
| secret-vertrag-close | Not Even Close | Clear a Vertrag trial with positive HP below 1%. |
| secret-vertrag-veteran | Too Angry to Die | Clear a four-giant Veteran trial with positive HP below 10%. |
| ev-minimalist | Minimalist | Clear wave 10 or later with at most three towers present throughout that wave. |
| ev-solo | The Last Line of Defense | Clear a wave using only one tower throughout. |
| ev-clear-all-maps | Home Turf Advantage | Clear wave 50 or later on all six Tower Range map types. |
| as-magnum-boss | Magnum Opus | Defeat a Crom boss using Magnum Shot for its HP damage. Required Glas mechanic targets are exempt. |
| as-irusan-ten | The Cat Came Back | Defeat Irusan ten times. |
| vertrag-veteran-four | Four Against One | Clear a Veteran four-giant time trial. |
| bandit-directions | Around the World | Discover regions in all four cardinal directions from Camp in one hunt. |
| bandit-distance | Far From Home | Discover a region at least ten map steps from Camp. |
| bandit-pacifist | Pacifist | Successfully wait out 25 wildlife encounters. |
| herb-perfect-ten | Perfect Ten | Complete ten consecutive nonempty Precision Harvest sprints without mistakes. |
| frames-bonus-clear | The Extra Mile | Clear the bonus frame. |
| rhythm-perfect-ten | No Strings Attached | Complete ten consecutive perfect Cutting Chorus sessions. |
| academy-missing-ten | New Debuff, Who This? | Cover every missing group on the first reveal in ten practice scenarios. |
| academy-streak-25 | Debuff Detective | Correctly cover the missing groups on 25 consecutive first reveals. |
| academy-all-groups | Know Your Enemy | Correctly cover every group in the missing-debuff practice pool. |
| craft-first | Free Flow | Record an accepted skill activation in Rotation Crafter practice. |
| craft-all-arcana | A Different Approach | Practice accepted skill activations with all ten Arcana. |
| craft-100-practices | One With the Weapon | Record skill actions in 100 practice visits with one Arcana. |
| craft-10000-actions | Ten Thousand Hours | Perform 10,000 accepted sandbox skill activations. |
| music-sets-three | The Right Tool for the Job | Configure three distinct saved music gear sets. |
| music-modeled-damage-50 | Battle Bard · 50% | Model an inspiring Battlefield Overture or Vivace damage bonus of at least 50%. |
| music-modeled-damage-70 | Battle Bard · 70% | Model an inspiring Battlefield Overture or Vivace damage bonus of at least 70%. |
| music-modeled-damage-90 | Battle Bard · 90% | Model an inspiring Battlefield Overture or Vivace damage bonus of at least 90%. |
| music-modeled-damage-100 | Battle Bard · 100% | Model an inspiring Battlefield Overture or Vivace damage bonus of at least 100%. |
| music-modeled-march-50 | Deja Vu · 50% | Model an inspiring March Song ally speed bonus of at least 50%. |
| music-modeled-march-75 | Deja Vu · 75% | Model an inspiring March Song ally speed bonus of at least 75%. |
| music-modeled-march-100 | Deja Vu · 100% | Model an inspiring March Song ally speed bonus of at least 100%. |
| music-modeled-defense-30 | A Most Powerful Melody · Defense 30 | Model an inspiring Enduring Melody defense bonus of at least 30. |
| music-modeled-defense-50 | A Most Powerful Melody · Defense 50 | Model an inspiring Enduring Melody defense bonus of at least 50. |
| music-modeled-defense-75 | A Most Powerful Melody · Defense 75 | Model an inspiring Enduring Melody defense bonus of at least 75. |
| music-modeled-protection-15 | A Most Powerful Melody · Protection 15 | Model an inspiring Enduring Melody protection bonus of at least 15. |
| music-modeled-protection-25 | A Most Powerful Melody · Protection 25 | Model an inspiring Enduring Melody protection bonus of at least 25. |
| music-modeled-protection-40 | A Most Powerful Melody · Protection 40 | Model an inspiring Enduring Melody protection bonus of at least 40. |
| herb-meme-69420 | Touch Grass, Literally | Gather 69,420 herbs. |
| ogham-nice-portfolio | Nice Portfolio | Keep 69 simulated Rune stones. |
| auction-ten-billion | The 1% | Earn ten billion gold from simulated Auction House sales. |
| cross-honest-work | It’s Not Much, But It’s Honest Work | Gather 100,000 herbs and earn one million ducats. |
| ogham-all-grades | Gotta Catch ’Em All | Collect every Rune word in every grade available for that word. |
| chapter-herb | Master Botanist | Earn all ordinary herb achievements in the current collection. |
| chapter-bandit | The Last Frontier | Earn all ordinary bandit achievements in the current collection. |
| chapter-ogham | Lord of the Runes | Earn all ordinary ogham achievements in the current collection. |
| chapter-sacred | The Sacred Guardian | Earn all ordinary Oath Workshop and Vertrag Survival achievements. |
| chapter-completionist | The Completionist | Earn every ordinary non-meta local achievement in the current collection. |
| hidden-hunt-1 | Something Between the Pages | Discover a hidden achievement. There may be more. |
| hidden-hunt-2 | A Curious Collection | Find a handful of hidden achievements. You have barely scratched the surface. |
| hidden-hunt-3 | Secrets Within Secrets | Discover 12 hidden achievements. Only a few remain. |
| hidden-hunt-4 | Nothing Left to Hide | Discover all 16 hidden achievements. |
| secret-notifications-dio | Kono Achievement Da! | Save a disabled notification grade for the first time. |
| secret-erg-rare | Against All RNG | Succeed at an Erg upgrade with a displayed success rate of 1% or less. |
| secret-crom-nohit | One Does Not Simply Walk into Crom | Clear a 50-wave Crom Bás Invaders cycle without taking damage. |
| as-budget | Budget Build | Clear a 50-wave Crom Bás cycle without combat stat upgrades. |
| craft-active-hour | Training Montage | Accumulate one hour of input-paced sandbox practice (idle gaps over 15 seconds do not count). |
| academy-review-all | Class Dismissed | Review every Debuff Academy lesson. |
| music-modeled-healing-200 | Healing · 200 | Reach modeled maximum Healing recovery of 200 in the Litany lab. |
| music-modeled-healing-500 | Healing · 500 | Reach modeled maximum Healing recovery of 500 in the Litany lab. |
| music-modeled-healing-1000 | Healing · 1000 | Reach modeled maximum Healing recovery of 1000 in the Litany lab. |
| music-modeled-party-healing-500 | Party Healing · 500 | Reach modeled maximum Party Healing recovery of 500 in the Litany lab. |
| music-modeled-party-healing-1000 | Party Healing · 1000 | Reach modeled maximum Party Healing recovery of 1000 in the Litany lab. |
| music-modeled-party-healing-2000 | Party Healing · 2000 | Reach modeled maximum Party Healing recovery of 2000 in the Litany lab. |
| combat-impact-10 | One Punch Milletian | Deal 10M in one boss skill hit, including only confidently linked triggered damage. |
| combat-impact-50 | That’s a Lot of Damage | Deal 50M in one boss skill hit, including only confidently linked triggered damage. |
| combat-impact-100 | LIMIT BREAKER | Deal 100M in one boss skill hit, including only confidently linked triggered damage. |
| combat-thousand-hits | Death by a Thousand Cuts | Record 1,000 personal boss hits in one encounter. |
| combat-billion | The Billion Damage Club | Deal one billion personal boss damage in one encounter. |
| combat-lifetime-100m | Lifetime Boss Damage · 100M | Accumulate 100M observed personal boss damage across unique full recordings. |
| combat-lifetime-500m | Lifetime Boss Damage · 500M | Accumulate 500M observed personal boss damage across unique full recordings. |
| combat-lifetime-1b | Lifetime Boss Damage · 1B | Accumulate 1B observed personal boss damage across unique full recordings. |
| combat-lifetime-5b | Lifetime Boss Damage · 5B | Accumulate 5B observed personal boss damage across unique full recordings. |
| combat-lifetime-10b | Lifetime Boss Damage · 10B | Accumulate 10B observed personal boss damage across unique full recordings. |
| combat-lifetime-50b | Lifetime Boss Damage · 50B | Accumulate 50B observed personal boss damage across unique full recordings. |
| combat-lifetime-100b | Lifetime Boss Damage · 100B | Accumulate 100B observed personal boss damage across unique full recordings. |
| combat-lifetime-500b | Lifetime Boss Damage · 500B | Accumulate 500B observed personal boss damage across unique full recordings. |
| combat-lifetime-1t | Trillionaire | Accumulate 1T observed personal boss damage across unique full recordings. |
| combat-oath-prep | Ready for the Oath | Observe personal Oath or Fateweaver evidence in an encounter-identified Sacred Guardian rotation or its preparation. Invisible steps are not verified. |
| combat-oath-chain | Snapshot in Motion | Observe a personal Fateweaver activation followed by Virtuous Oath in a Sacred Guardian encounter or its preparation. |
| combat-pall-opening | Immediate Ruination | Deal boss damage within the first second of a recorded Pall application. |
| combat-nine-opening | The Perfect Opening | Observe all nine debuff slots simultaneously within 15 seconds of boss appearance. |
| combat-perfect-burst | Perfectly Dressed for the Occasion | Deal 50M boss damage in one continuous overlap of Time Shift, Pall and all nine debuff slots. |
| combat-party-deathless | Everybody Lives | Complete all three Bri Leith gates in one full four-player recording without any party deaths. |
| combat-perfect-day | A Perfect Day | Complete all three gates deathless as a party with at least 97% personal Overture or Vivace coverage in each gate. |
| combat-roster-25 | The Fellowship | Complete 25 verified full Bri Leith runs with the same four-player roster. |
| combat-roster-100 | The Usual Suspects | Complete 100 verified full Bri Leith runs with the same four-player roster. |
| combat-arcana-100 | Ol’ Reliable | Complete 100 verified boss clears with the same encounter-identified Arcana. |
| combat-academy-practice | Theory into Practice | Cover all missing-debuff groups in Academy practice and earn Versatile Support. |

**Limits:** No validated live Litany scaling formula was available; reference snapshot values 0.05 defense and 0.01 protection per stack were themselves marked under verification. The default provisional model uses combined maximum recovery × 0.01 defense / 0.002 protection per stack plus direct bonuses; manual, proportional and legacy estimates remain selectable. See [Litany guide](20-HARMONIC-SAINT-LITANY-DRAFT.md). No Golden Wool ID guessed. Oath preparation is a proxy rather than full checklist verification. Caster-specific support, exact revival-based achievements, comparable DPS consistency, all-game daily/active-time aggregate challenges, graded flash-card recognition and memorized rotation completion remain deferred. Challenge thresholds are designed, not verified full-run attainability. Physical-device, actual hosted PWA updates, exhaustive translation review, complete gameplay and backup round trips for all new counters remain unverified.

Expanded comparison records retain recording-player Song of Tuan (1124) intervals. This auxiliary data does not enlarge the burst evidence scope. Only full-session exports or their retained archive facts qualify for Tuan renewal; aggregate music summaries cannot prove it. Aggregate target condition uptime never proves exact Pall overlap.

On a cold advanced Vault visit, the optional local combat worker evaluates the complete imported reward projection, including rotation, coordination, lifetime combat facts and dated evidence. The main thread checks the current snapshot and auxiliary inputs, commits banked facts, and reuses the resulting award/date rows. Local game awards and archive/import-specific award bookkeeping remain on the main thread; individual report parsing and archive rotation extraction can use disposable local workers. Verified persisted award projections skip worker scoring. Portable or failed worker jobs fall back to the original synchronous evaluation. No award criteria, banked dates or backup data change. See [Rotation Highlights](03-ROTATION-HIGHLIGHTS.md).

The hosted award worker requests detailed records on demand, retaining compact winning windows and historical coordination facts. Eligible indexed Vault profiles cache report facts and reuse the dated award projection; Book navigation adds no evidence reads. This is separate from the interactive three-candidate shortlist; historical awards still consider all eligible evidence.

## Achievement delivery

Award records are saved before presentation. The compact local notification queue orders Achievement/Noble (Frontline/Wartorn), Heroic (Conqueror), then Legendary/Immortal, Mythic and Secret. Active games receive non-interactive timed top notices; Vault and Settings batch lower grades by viewport capacity. Heroic notifications display up to three at a time. On safe routes, click or tap a timed achievement or use Skip achievements to dismiss the current batch and continue immediately; the book and remaining queue are unaffected. High grades defer until a known game pause/end or a safe route, and require confirmation for each repeat, with increasing multipliers. Repeated lower grades consolidate within the pending batch. Settings can disable each non-Secret grade and the restore parade independently; the first saved grade disable unlocks a hidden Secret achievement. Secret has no individual opt-out. Explicit restore replays earned visible awards by default, honoring the receiving device’s preferences. Combat awards and labels remain gated. Queue data is presentation-only, separate from backups and original evidence; storage failure cannot invalidate earned progress.

Music and Rotation Crafter expose their actual Begin/Finish session state to the celebration queue; a finished practice does not need to be left before a queued high-grade celebration can display.

## Responsiveness

The inline Book builds its catalog from the existing award display model; only the current spread is rendered. Saved earned awards remain visible while results are pending.

Static category tags are memoized for the session; the earned and hidden-visibility model is still rebuilt from current awards. The import-driven distinction queue commits completed raw evidence before yielding between recordings during active gameplay or when the document is hidden. An in-flight read or projection can finish; saved awards remain available.

Actual DPS and historical award passes reuse recently read evidence when it fits the bounded temporary working set. Persisted compact group references can avoid rebuilding unchanged reference inputs; exact scoring and the earned ledger remain independent. No page visit triggers Arcana medal calculations.

Seven public Vertrag Party Challenge awards recognize standardized Veteran four-giant survival and clear proficiency. Challenge bests are saved with the training profile and are not inferred from historical custom-tuned results.

## Weekly Quests

The Weekly bookcase volume has 16 repeatable awards: 13 activity awards, one universal award, one full-set award, and one maximum-tier award. The displayed stack is the synchronized count; each full set of all 13 activities adds one collection stack. Weekly awards do not change ordinary collection milestones. Open Weekly Quest in the Vault to view the current challenge, navigate to its game, and claim a reward when online participation is available. Username disclosure occurs before participation. Ordinary offline play remains independent; the last saved weekly counts remain available in the matching profile, including backups. Online participation is currently supported on the configured hosted HTTPS application; portable play remains offline-capable.


### Gate 3 survival and weekly expansion (0.4.23)

Gate 3 has 36 local achievements, retaining all 22 existing IDs. Four Gate 3 weekly entries (repeatable participation, three completions, five completions, Maximum clear) expand the Weekly catalog to 90 definitions. The original 13-game collection is frozen. Existing 172-preset services synchronize as before; the 14 new presets are not publishable until the service and event producer are updated.

## Vault Trophy Case and inline book

The Achievement Book is always visible in the Vault, with chapter navigation and the Bookshelf. The Trophy Case shows up to five distinct earned achievements by highest prestige grade, breaking ties by date and displaying the selected five newest to oldest. Choose **Add to Trophy Case** from an earned entry and replace a slot if full; remove a slot or reset to automatic at any time. Custom selections persist in ordinary profiles and backups, and hidden or unavailable achievements are not shown. Earned Legendary, Mythic and Secret entries offer **Replay celebration**. Replays use the original animation but do not award anything, affect progress or consume queued notifications.

## Source references

1. Achievements, Vault and book UI: [`app.js`](../../Companion%20Files/app.js).
2. Evidence rules: [`skill-evidence.js`](../../Companion%20Files/skill-evidence.js), [`skill-use-rules.js`](../../Companion%20Files/skill-use-rules.js).
3. Responsive layout: [styles.css](../../Companion%20Files/styles.css) and [book geometry regression](../../tests/book0323a_layout_test.py).
4. [Achievement expansion regression](../../tests/achievements0322_test.js), [impact inference](../../tests/impact0322a_litany_test.js), [Tuan evidence](../../tests/tuan0322d_evidence_test.js).
5. [`tests/achievement0323d_dates_test.js`](../../tests/achievement0323d_dates_test.js), [`tests/storage0323d_batch_test.js`](../../tests/storage0323d_batch_test.js) — recording-date provenance and batched report hydration.
6. [Imported projection cache regression](../../tests/achievement0325_projection_test.js).
7. [Persistent projection regression](../../tests/achievement0326_persistence_test.js) and [scoped Book browser regression](../../tests/book0326_scoped_browser_test.py).
8. [Prestige and section catalog regression](../../tests/book0336b_catalog_test.js).

## Forgotten Bastion challenges

0.4.94 adds nineteen encounter and floor challenges. Evidence is stored separately from legacy aggregate counters; hidden challengers are not shown until earned.
