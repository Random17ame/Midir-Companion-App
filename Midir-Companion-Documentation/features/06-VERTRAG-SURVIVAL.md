# Vertrag — Giant Phase Survival Grounds

**Applies to:** Arcana Companion 0.4.7.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Pre-run flow

- The initial screen is a playable arena preview. **Click individual giants** to toggle their stomp source active/quiet, then choose **Time Trial** or **Endless**. The tutorial uses a bouncing click prompt attached near the southeast giant. Its text and arrow are bounded to the canvas so the prompt cannot bounce offscreen. Time Trial has **no time-limit selector**; its elapsed time measures the fastest full clear.
- Next choose defense: **Easy** (shield, 8% incoming attack damage), **Normal** (heavy breastplate, 52%), **Hard** (leather armor, 100%), or **Veteran** (sunglasses, 160%). These modifiers affect the existing attack-damage model, not every fixed-damage effect.
- Internal drill progression data still exists, but locked challenges are not shown in the primary mode picker.

## Combat and visibility

- A top-down/camera-following survival arena includes giant stomp warnings, Vertrag attacks, knockback, progression and records. The player has a **health bar above the character** and a low-HP warning. The potion key defaults to **H** and can be rebound in Controls.
- Vertrag remains stationary between attacks; only his charge/uppercut sequence and teleport/slam sequence change his position. Pizza’s ordinary combat also has no passive pursuit; axe strikes, Whirlwind and Subsidence provide movement.
- Vertrag’s charge **locks the player’s current location at windup**, then dashes all the way to that location before uppercutting there—even if the player moves. Charge travel time depends on distance.
- Each giant's own bar appears just below it, starts completely full, and drains as Vertrag's shadow covers the giant. The bar is **rendered in a foreground pass outside the circular arena clip**, remaining legible over effects and floor art, including at the bottom diagonal positions; it is kept within the canvas when its giant approaches the camera edge. The bar is empty when the giant falls. There is no duplicate per-giant HUD outside the arena.
- Time Trial continues until all four giants are defeated, the player is defeated, or the player voluntarily ends the run. There is no deadline. **Only completed clears** are eligible for the minimum elapsed-time record, grouped by defense choice and number of active stomping giants; unfinished trials are not records. Older countdown-trial times remain retained in a clearly labeled legacy section because those records did not distinguish clears.
- The proximity-based quiet zone and its ground ring are **20% larger** than the original two-stomp-radius rule: `2 × stompRadius × 1.2`. Configured occupied giants also do not stomp.

## Training Points and supply shop

A shop is accessible from the initial challenge screen and after an attempt. Training Points are earned from avoided stomps and bonuses for clearing challenges; voluntarily ending a run awards no points. Purchases are deposited in the **shared** Special Upgrade or Reforge Simulator inventory: upgrade stones (standard, protective and Ladeca/Eweca), Erg Unlock Assist Potions and Dazzling Reforging Tools. Costs are Companion economy parameters, not live-game prices. The separate currency and points balance are included with Vertrag in ordinary profile backups.

## Graphics and data

- Uses the supplied 98-frame Vertrag sprite library and separate axe projectile with one fixed scale and ground pivot. The individual runtime PNGs are losslessly trimmed only at transparent outer margins. The authored atlas and handoff are retained in [vertrag-sprites](vertrag-sprites/ART-HANDOFF.md). Player Arcana silhouettes are unchanged; assets are local and fallback shapes keep the game functional if an image fails to load. Controls, options and records use a dedicated browser save key.

## Achievement progression

Saved avoided-stomp totals, perfect results, four-giant endless bests (60/120/180 seconds) and completed four-giant trials support new awards. Existing saved values may qualify.

### Arena-edge visibility

The playable arena boundary constrains the player’s **position**, not the visible character silhouette: the player sprite, overhead HP bar, and floating hit numbers continue rendering across the visual perimeter when approaching the 1 and 11 o’clock giants. Ground hazards and arena effects remain clipped to the arena. (`Companion Files/vertrag-survival.js`)

## Mobile controls

On touch devices, Vertrag survival provides a right-side analog stick or four-way D-pad, a dedicated potion control with a live cooldown label, and two-finger arena pinch zoom. Portrait keeps the arena above controls; landscape places controls beside it. Touch selections work in giant setup and defense menus. Keyboard, left-click movement, and desktop wheel zoom remain supported. See [Mobile features](18-MOBILE-FEATURES.md).

## Setup accessibility (current)

On touch screens and narrow viewports, the Trial/Endless mode selector is **below the giant-selection canvas**, not layered over the giants. All four giants remain directly tappable before choosing a mode; movement/combat rules are unchanged. [1] `Companion Files/vertrag-survival.css`.

## Mastery records and evidence

Untouched four-giant trial clears now have their own persistent count, distinct from unrelated perfect runs, supporting cross-activity mastery.

## Responsiveness

Vertrag avoids replacing identical HUD markup. Original simulation and rewards are unchanged.

Unchanged timer, score, zoom and potion labels are not rewritten on every frame. Movement, camera and encounter timing are unchanged.

The Party Challenge offers standardized four-active-giant Veteran Endless and Time Trial presets using default arena tuning. Temporary presets preserve custom practice settings. Its separate best times and survival medals (1, 2, 3, 5 and 10 minutes) appear in a screenshot-friendly card on the setup, records and qualified result screens. A verified trial clear and a no-damage clear earn additional distinctions. A run modified through tuning cannot qualify; existing ordinary records and awards are retained but are not retroactively labeled standardized.

## Content Simulation and Anchor Rush

Vertrag is available exclusively from Content Simulation under Brí Leith Gate 1. Its purpose is giant survival and boss attack avoidance; dedicated Anchor Rush timing practice is reserved for the planned Gate 3 simulator. Optional Anchor Rush remains available in unranked survival runs. Press the rebindable **Q** key (default) or tap the Anchor Rush button to load the skill. Click/tap an arena location to travel; press the skill key again or Escape to cancel aiming. The cursor becomes a crosshair, with a range ring and a projected landing marker. Landing is clamped to both range and the legal arena boundary. Steering cannot interrupt a committed rush. Loading alone grants no immunity; all existing attack and aura damage is blocked only during travel. At landing normal vulnerability resumes.

Rank 1 range is 13 m; the master title adds 2 m, multiplied by the assumed Dan secondary title bonus of 1.20, for **15.4 m**. The 41 px avatar is approximated as 2 m tall: 20 world pixels/m, giving a 308 px maximum independent of camera zoom. The fixed 0.4 s simulation travel time is provisional, not a verified live-game duration. Dorcha cost and gain are not enforced. A run using unlimited-Dorcha Anchor Rush is unranked, with its time and use count visible on the result screen but no historical record, Training Points or achievements granted. The standardized Party Challenge disables Anchor Rush to preserve comparability. No pre-existing record is revoked. The shared movement API also provides a percentage-based March Song speed helper for later drills; no March Song buff is applied in Vertrag.

## Gate 1 Pizza practice

Starting outside the center gives unlimited camera acclimation; the boss appears and HP progression starts on entry to the central area. Initial zoom shows approximately 30% of arena area. Pattern charge and inter-pattern lock delay are 2.5 seconds each; the distinct initial catch window stays one second.

Open Pizza practice in Content Simulation. This prototype independently reuses the existing Vertrag arena, actor drawing, knuckle attack states and Anchor Rush helper. The first preparation uses axe attacks instead. It does not modify Giant Survival records or unlock its achievements. The user can configure Normal (party protection and one TT attempt per phase) or Chaos (no TT, random target each wave), 0–7 other bodies, initial deaths, Taunt extension, direction, movement speed bonus and provisional aura radius. Living teammates react gradually to the rally flag and boss threats in preparation; after pattern lock they react to actual safe slices. Corpses remain where they fell. Key defaults: Q Anchor Rush, E Taunt, R rally flag, WASD movement, Escape cancel/pause; click/tap movement and shared mobile stick are supported. Preferences and best resolved/led wave counts are local and included as optional Pizza training extras in profile backups. These are unranked practice records, not live encounter clears.

- Preparation starts at 60%, draining one percentage point per three seconds until 55%. Axe form chooses the advancing three-swing combo or Whirlwind. Whirlwind targets a random living player and travels along fixed 240-unit straight legs at 150 units/s, shortened at arena boundaries. Odd reversals retrace the direction; even reversals select a random living player (which may be the same one). Its 9.96-second loop continues independently of travel direction and ends at the authored exit cue, followed by exit and recovery. The 55% mechanic waits for the entire attack to finish. Before 55%, a 5% chance at each attack decision switches form: axe throws the weapon outside the arena, with no landing object or hit damage; knuckle form reacquires it in place after a short reused pose sequence. If needed, the boss reacquires the axe before the first Pizza begins. Ordinary movement, damage, probability and pickup presentation are provisional tuning. The first barrier is visual only; the axe rises and holds during charge and hits precisely at the existing pop event. Initial target selection/lock takes approximately one second, with a green beacon shortly before lock.
- Tenacious Taunt consumes the sole attempt per phase, even on failure. Its aura lasts 5 seconds plus 0–6 seconds of extension. A qualifying overlap at center captures future Pizza targeting permanently for that phase, independently of ordinary TT duration. Without a catch, a random player or corpse is selected for each wave. The current locked pattern cannot be redirected.
- The first pattern has two safe slices; later directional patterns have one, shifting one slice per wave relative to the selected target's lock-time angle. Dots are references, not snapping points. Green danger charges outward for 2.5 seconds, then detonates; the next lock follows after 2.5 clear seconds. The center ring is dangerous to non-targets. A non-aggro player in danger at detonation dies even during Anchor Rush; committed landing position is used. Normal preparation damage respects travel-only i-frames.
- Wave ten shows an all-arena charge and flash. Barrier damage and final protection checks are intentionally omitted. HP holds at the threshold during Pizza, then drains visibly at center over a provisional three-second transition to 20%. After the first final slam recovery, the mandatory visual axe throw releases the weapon outside the arena at the authored 740 ms cue, without damage or a persistent weapon. No ordinary attacks intervene. The second preparation (20% to 15%) remains knuckle-only. When the second barrier forms, Vertrag visually regains the axe in place; every second Pizza pop uses the same overhead axe slam and recovery as the first. No ordinary axe attacks or additional throw are triggered. Casualties persist, the beacon resets, and TT is available once again. After the second final-wave flash HP drains to zero and the practice ends.
- Results show waves resolved/led, catches, casualties, safe reactions and clutch landings. No new ranked achievements or protection management are implemented yet. True solo with no other targets is necessarily simplified until protection management exists. Timing, arena radii, simulated party reaction, and the exact green effects require real encounter playtesting. The new interface has partial Korean/Spanish labels with English fallback for dynamic text.

Gate 2 Storm Rush is now available as a separate Content Simulation card. It uses a lightweight custom arena with a close camera, grouped Rush lanes, provisional circular knockback checks, and Breath on 40% and 20%. Normal uses simulated HS casts for circle protection; Harmonic Saint and Veteran expose support/self-immunity buttons for timing practice. The 90/75/60 phases also track whether North/East/South/West stay preserved for the later 50% phase. Remaining planned drills: Gate 3 laser and dangerous circles. References: [Brí Leith guide](https://mabi.labanyu.com/dungeon/brie-lech), [Brí Leith Practice Tool](https://di-wen25.github.io/Mabinogi-Bri-Leith-Practice-Tool/), [Horse DDR reference](https://web.ntnu.edu.tw/~499470323/horse.html). Pizza and Storm Rush are independently implemented from user-provided mechanic descriptions and public behavioral reference review; external simulator code is not incorporated.

## Gate 2 — 50% Horse DDR

Horse DDR is independent of Storm Rush. For 1–3 players, exactly that many distinct cardinal rocks spawn randomly at 50%; the player starts in clear central staging terrain, not the contaminated origin and uses primary/fallback priority, then remaining directions, and NPCs take distinct assignments. With 4–8 players all four rocks spawn; the party pre-positions at assigned cardinal marks and HP drains toward 53% while the party positions; readiness gates the final approach to 50% at one third percent/second. The button reports the number of ready party members. The small-party approach starts at 54%. HP holds through the approximately 20-second mechanic, then drains to 40% without simulating the next Rush.

- **Sanctuary:** Continuous per-player occupancy starts the provisional 7-second timer. All spawned rocks must be occupied at every impact. Each death adds one second to everyone's requirement, including previously protected players. Leaving the circle resets individual progress; another empty circle revokes global protection immediately. Simultaneous deaths can invalidate the same volley. This individual-start interpretation (rather than a shared timer beginning at the last arrival) is provisional. The three English resonance messages reproduce the supplied footage; Korean/Spanish are descriptive translations, not verified official client strings. Standard shows the circle and messages, not a grid, off-screen rock hints or protection countdown. Guided adds assignments, occupancy, timing, rotation points and safe landing samples.
- **Lasers:** A random living target supplies the locked world x or y coordinate. Random axis choices may repeat. All lines span the arena, including opposite rocks; independently timed telegraphs overlap. Defaults are 1 s telegraph, first telegraph at 2.4 s after spawn, intervals start at 0.6 s, decreasing by 0.016 s per attack to 0.4 s. From 9.5 to 17.5 s into the active phase the interval progressively decreases further to 0.12 s, leaving about eight or nine simultaneous warnings near the peak. Late axis selection limits consecutive same-axis warnings to two while both axes overlap; every attack still targets a living player. This late-phase pressure curve is provisional, designed to reproduce the escalating in-game pressure rather than a measured exact cadence. A 47.5% circle-diameter width plus player collision margin is provisional. Centered perpendicular overlaps leave diagonal safe pockets; their exact area depends on the locked lanes. No laser-specific iframe bypass: the committed Anchor landing is checked.
- **Movement:** For 1–3 players, choose Anchor Method (6/11/3, 6/3/11, 6/9/1 or 6/1/9, facing outward) or Whatever Works Method; only these parties select a fallback sanctuary. For 4+ players, the 2x2 method is mandatory in setup, with adjacent-cell movement preferring the starting point and no fallback sanctuary. NPCs evaluate actual geometry, with emergency movement/Anchor fallback and configurable reaction delay/error rate. The player is never snapped to grid cells. Shared Anchor Rush uses the existing 15.4 m range and 0.4 s travel; intra-circle jumps preserve occupancy, external-to-internal jumps count only once landed. WASD/arrows, click/tap, shared touch stick, customizable Anchor key, March Song/speed bonuses, and adjustable close oblique camera with rotation/zoom controls are supported. Synthesized stereo spawn cues are not game audio.
- **Arena:** Shared reconstructed Gate 2 floor, directional scenery and teal crystal rocks. Sanctuary centers are 82% of arena radius from center, circle radius is 14%; values are provisional screenshot/video estimates. Standard/compact gunk layouts are illustrative radial strips of pre-existing green hazards, not imported Storm Rush runs. Walking into green gunk crystallizes and is fatal after a provisional five seconds; no HS rescue or red-state preset in this drill. Anchor skips ground contact while traveling, but landing in gunk still crystallizes.
- **Persistence:** Optional DDR backup extras store settings and local unguided clear count. Guided or altered protection/width runs do not count. No live achievements. Previous non-Gate-2 art assets are unchanged. See [DDR engine](../../Companion%20Files/content-ddr.js), [mechanic tests](../../tests/content046_ddr_test.js), [browser tests](../../tests/content046_ddr_browser_test.py).


Mobile frame pacing: the canvas remains display-frame driven; the setup preview and HUD use reduced refresh rates. Encounter sprites are warmed in setup without changing artwork. Short slow frames are processed in bounded substeps; paused/hidden time is excluded, and long gaps are capped at 150 ms. Local achievement evaluation waits during active Vertrag play.

## Shared Gate 2 boss sprites

Storm Rush and Horse DDR use the same Brontanas renderer with separate transparent idle, rear, stomp, scrape, gallop and breath key poses plus eight gallop frames. Revised poses use the black mane and head, white chest, turquoise rear armour, orange dorsal spikes and floating ornaments from the additional cinematic. Gallop frames use small limb-region deformation of the new running pose. Visual poses follow existing attack events; attack cadence is unchanged. Artwork is preloaded when entering practice and the procedural rendering remains a fallback.

Gate 2 attack visuals share a transparent red → turquoise/green → amber/red Rush pulse and golden lightning impact, with existing collision bounds and timing unchanged. The circle and stomp effects are simplified; cached red/green corruption textures render within the existing hazard geometry. Colour and pulse timing are approximate, based on the user footage.

## Content practice mobile controls and frame pacing

Pizza, Storm Rush and Horse DDR share the analog/D-pad preference, tap targeting, Anchor Rush and live zoom buttons. Storm Rush also offers live camera facing. Landscape layouts put movement and skill controls beside the arena. Simulation advances in fixed steps based on elapsed display time, with a 500 ms catch-up bound, throttled HUD work and no continuous paused canvas redraw. Hidden tabs pause practice; leaving a route releases its inputs and loop. The shared Gate 2 arena uses a cached floor texture and cached ground scenery; attack artwork is unchanged. Native phone performance is not yet measured.

## Shared Gate 2 arena and placement assessment

The floor is a perspective-corrected composite of north/east/west reference screenshots, with foreground columns and player overlays removed. The actual circular playable boundary remains 452 world units; scenery and decorative crests are outside it. Separate approximate north waterfall/pool, NE shoreline rock, south arches, east intact columns and west intact/broken columns rotate with the camera. Floor seams and engraved bands serve as natural positioning references.

Storm Rush checks all four future sanctuary circles against actual center-to-edge strip geometry before 50%; any intersection is flagged as compromised, and sampled covered area is stored per phase. This is deliberately conservative rather than declaring every partial overlap fatal. Guided practice shows the circle footprints. Compact and distributed placements are orientation-flexible; no mandatory starting sector. After 60% the recorded footprint status is frozen. Each Rush independently selects a living player/NPC at telegraph start, locks the radial angle through impact, and leaves corruption only on that half of the arena. DDR lasers alone cross the full arena. Both Gate 2 drills default to fixed north-facing camera at 2.2 zoom; Z/X, right mouse drag or on-screen buttons rotate independently of movement. Optional automatic camera modes remain available. DDR uses the same circle geometry and retains its separate illustrative gunk layouts.

## Source references

1. Arena, controls and mechanics: [`vertrag-survival.js`](../../Companion%20Files/vertrag-survival.js), [`vertrag-survival.css`](../../Companion%20Files/vertrag-survival.css).
2. 0.3.11e regression: [`vertrag0311e_trial_bars_test.py`](../../tests/vertrag0311e_trial_bars_test.py) checks timer removal, in-frame bars, clipping, draining and successful-clear records.
3. Shared inventory reward APIs: [`Companion Files/special-upgrade.js`](../../Companion%20Files/special-upgrade.js), [`Companion Files/reforge-simulator.js`](../../Companion%20Files/reforge-simulator.js); regression [`tests/vertrag_theta_session0311f_test.py`](../../tests/vertrag_theta_session0311f_test.py).
4. Shared backup: [`app.js`](../../Companion%20Files/app.js).

5. Shared movement: [`content-movement.js`](../../Companion%20Files/content-movement.js), [`content043_anchor_test.js`](../../tests/content043_anchor_test.js), [`content043_browser_test.py`](../../tests/content043_browser_test.py). Range and title sources: [Japanese Mabinogi Wiki — Anchor Rush](https://wikiwiki.jp/mabinogi/%E3%82%B9%E3%82%AD%E3%83%AB/%E3%83%81%E3%82%A7%E3%83%BC%E3%83%B3%E3%82%B9%E3%83%A9%E3%83%83%E3%82%B7%E3%83%A5/%E3%82%A2%E3%83%B3%E3%82%AB%E3%83%BC%E3%83%A9%E3%83%83%E3%82%B7%E3%83%A5), [Chain Slash master titles](https://wikiwiki.jp/mabinogi/%E3%82%BF%E3%82%A4%E3%83%88%E3%83%AB/%E3%83%81%E3%82%A7%E3%83%BC%E3%83%B3%E3%82%B9%E3%83%A9%E3%83%83%E3%82%B7%E3%83%A5).

6. Pizza controller and UI: [`content-pizza.js`](../../Companion%20Files/content-pizza.js), [`content044_pizza_test.js`](../../tests/content044_pizza_test.js), [`content044_pizza_browser_test.py`](../../tests/content044_pizza_browser_test.py).
7. Gate 2 Storm Rush controller and UI: [`content-rush.js`](../../Companion%20Files/content-rush.js).
8. Horse DDR: [`content-ddr.js`](../../Companion%20Files/content-ddr.js), [`content046_ddr_test.js`](../../tests/content046_ddr_test.js), [`content046_ddr_browser_test.py`](../../tests/content046_ddr_browser_test.py).

9. Shared Gate 2 art: [`content-brontanas.js`](../../Companion%20Files/content-brontanas.js), [`content046c_brontanas_test.py`](../../tests/content046c_brontanas_test.py), [`content046c_brontanas_render_test.js`](../../tests/content046c_brontanas_render_test.js).
10. Shared Gate 2 floor and geometry: [`content-gate2-arena.js`](../../Companion%20Files/content-gate2-arena.js), [`content046f_arena_test.js`](../../tests/content046f_arena_test.js).

### Shared practice controls

Pizza, Storm Rush and Horse DDR use the same icon skill palette, with loaded/ready state and available cooldowns. In landscape the skills sit to the left of the arena and the movement stick/D-pad to the right; in portrait they occupy separate columns below the arena. Camera and pause/exit controls are separate. Existing keyboard bindings and ground targeting are unchanged.

## Brí Leith practice setup and Gate 2 characters

Pizza, Storm Rush and Horse DDR each present a single illustrated setup screen with explained choice cards, compact selectors, context-dependent options, and a direct Start button. Optional calibration and controls are under Advanced. Saved choices remain the defaults. Both Gate 2 modes assume March Song +65%; speed potions are not modeled and cannot stack through old saved preferences. Storm Rush and Horse DDR reuse the existing animated Vertrag character frames at the same world scale. The player follows the profile Arcana (HS practice displays Harmonic Saint), while party members use unique remaining Arcana silhouettes. Visual identity does not modify simulated roles, hitboxes, speed, skills or protection. All frames are available in the offline shell.

## Gate 2 scale and HS support calibration

Arena radius 904 (diameter 1808 world units), avatar 41 units (~2 m), 20 units/m and Anchor range 308 units (15.4 m). Both cameras have a 0.9–2.5 zoom range, default 2.2; the wider gameplay limit is provisional pending screenshot/device comparison. Sanctuary proportions remain 82% and 14%. DDR starts near the NW rim for distributed layouts, near North for compact layouts, or in clear central staging for small parties. NPCs use legal path/Anchor landings. Radial gunk examples are not recorded live layouts.

HS-only Easy/Normal/Realistic selection uses 5/2.2/1.5 relative shield units; stomp and circles consume one, minor prep hits 0.15 (provisional), and the shield-breaking hit still prevents knockback. Echoes is loaded and ground-targeted, 5 s cooldown, 6 m radius and 14 m cast range provisional; always shields the caster. Pulse radius 7 m, range 14 m, 15 s duration, 60 s cooldown; requires 1 s continuous occupancy and loses protection on exit (provisional), with mobile cardinal shortcuts. Blessing applies 6 s party protection, 120 s cooldown; party-wide targeting provisional. Neither support nor overshields protect from lethal Rush/red gunk. Each subsequent Rush prep represents 45 skipped combat seconds for support cooldowns, not a reset. Shields/Pulse/Blessing expire over this skipped combat. HS clears require all teammates alive; only unguided clears count toward difficulty-specific records. Boss follows players in prep, pauses 1 s, rears 1.5 s, stomps, returns to center and begins Rush. Ordinary attack damage/cadence and jump interval are provisional.

### Gate 2 Rush and Anchor fidelity (0.4.6n)

Radial Rush strips use a provisional 120-unit (6 m) width, shared with DDR starting corruption. During a Storm Rush mechanic all existing corruption is red and lethal; phase completion restores green. DDR full-map laser width remains sanctuary-relative, reduced to 47.5% of the circle diameter (approximately 6.01 m). Loading Anchor Rush blocks walking, displays a green ornamental ground-target cursor on desktop, and shows the packed skill icon overhead in Pizza, Rush and DDR; travel alone grants existing travel immunity. Brontanas rendering is 12% taller without changing collision or artwork.

### Gate 2 practice controls

- Remove redundant Keep Current Choice buttons. Storm Rush party count is only a setup choice for HS; simulated teammates remain alive in ordinary practice, but actual casualties matter for HS. Original sanctuary count remains mandatory at 50%. NPCs use range-limited Anchor Rush to reach safe ground when necessary.
- Storm Rush starts off-center with frozen HP and no boss until entering the central activation area, allowing camera acclimation.
- Both Gate 2 modes expose Iron Will, Shield of Trust, Dance of Death, Final Shot (Shift-click / touch teleport, other skills locked), and Shadow Cloak (10s, 50s cooldown, translucent character). March Song sets walking speed to 165% of base; Shadow Cloak replaces it with 200%, not 330%. Shield of Trust adds 38 percentage points to either movement bonus (203% with March Song, 238% with Shadow Cloak). Both Gate 2 modes display a full projected ground circle for its active duration; visual styling is provisional. Gate 1 movement unchanged. Defensive timings and Final Shot teleport range remain simulator estimates; lethal Rush and DDR hits bypass defensive immunity.

### Current encounter tuning

Breath deposits persistent 40-degree corruption at its third pulse, with a wider 45-degree lethal hit zone; the deposit is red until phase completion, then green, and reactivates during subsequent Rush phases. Pizza direction is always randomized at pattern start, ignoring legacy saved direction preferences. Rush and DDR widths and Anchor travel time remain approximate video-based tuning values, not verified exact game dimensions. Existing default DDR width settings migrate from 60% to 47.5%; other custom values are retained.

### Current encounter pacing

Pizza has no damaging boss aura outside Giant Survival. A recovery potion (H by default, rebindable, also in the skill bar) restores the player to full HP every 30 seconds of elapsed game time. It does not revive or prevent forced Pizza deaths. Active Whirlwind draws nearby living players toward the boss (including just outside its hit radius); suction is stronger in the core, which carries passive players with the moving boss. Movement away can overcome suction, and Anchor Rush flight is unaffected. There is no suction during entry, exit, or other attacks. Gate 2 desktop camera selection is above the arena, while touch layout is unchanged. Throw pose hold is three seconds (1.5 seconds tracking); Whirlwind consumes its full nominal leg time even at the boundary. Gate 2 late Rush intervals are two thirds of the earlier interval, with unchanged warning durations. Breath first pulse to red is 1.5 seconds (0, .65, 1.30 seconds; red at 1.50). Final Shot 45 seconds and repeat teleport; Final Shot and Dance of Death cancel through overhead skill buttons. Iron Will 180 seconds / 600 seconds from activation, no overhead skill icon. Rapid HP skips age timers at five seconds per HP percentage point, while normal drain uses elapsed real time.
