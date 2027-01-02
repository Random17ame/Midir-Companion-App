# Positioning, frame challenges and chase games

**Applies to:** Arcana Companion 0.4.94c.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Activities

- Includes class-themed positioning and aiming exercises, Frame Bowling, Elemental Knight pig pursuit, and Brawler Bandit Hunt. Input and scoring rules are local practice mechanics.
- Pig Pursuit supports separate mobile Carrot and Rider Balance sticks; Bandit Hunt and the AS/AG positioning labs also have touch input. Desktop mouse/keyboard input remains available.

## Mobile positioning controls

- **Alchemic Sharpshooter Positioning Lab:** Drag the blue player, red targets, or larger aiming handle with a finger. Attack shape, angle, reach, and spread remain adjustable with touch-friendly form controls.
- **Arsenal Gunner Field & Firing Lane Lab:** Use the orange **Detonation Field** mode to tap a location (including a target) and place a field. Switch to purple **Heavy Artillery** mode, then tap a target to center the target-based circular attack. Drag player/enemies to rearrange freely. Attack areas are illustrative rather than calibrated Mabinogi hitboxes.
- **Target Frames (AS/AG):** Move the player and rotate the firing lane with touch. AG has separate orange field-placement and purple artillery-target modes; tap a target to aim artillery, while the enemies remain fixed in frame challenges. Fire / Next / Reset buttons remain touch-accessible.
- In both labs, fields and Heavy Artillery have distinct colors and controls. The underlying hit/overlap calculations remain unchanged.

## Records and rewards

- Progress and supported rewards connect to the Companion’s locally saved achievements/economy. The games do not send live game commands or perform real inventory changes.

## Bandit exploration records

Count unique discovered regions excluding Camp within each hunt; revisiting a region does not increase the total. Track lifetime discoveries across hunts, best clean exploration before any failure, fully resolved regions (no stolen/failed tiles), and number of discoveries upon returning to Camp. Existing completed hunts without discovery counters cannot receive historical exploration credit.

## Pig Pursuit mobile inputs

Pig Pursuit uses independent touch sticks: the carrot-direction stick points the pig toward a target while the rider-balance stick applies an opposite lean for stability. Both can be manipulated simultaneously. The desktop mouse steers independently of WASD or arrow-key balance. Difficulty selection, collectible effects, world collisions and score values are unchanged. Physical-phone multitouch responsiveness is pending.

**References:** `Companion Files/ek-pig-pursuit.js`, `Companion Files/styles.css`, `tests/mobile038_pig_ev_test.py`.

## Compact mobile action UI (current)

Arsenal Gunner places its Detonation Field and Heavy Artillery touch selectors and Commit/Randomize/Clear action buttons **above** the positioning arena, with icons where bundled skill artwork exists. Advanced firing parameters remain below the arena. Pig Pursuit's initial mobile overlay is a single brief instruction and a visible Begin Ride button; desktop keyboard explanation remains available only for desktop input. Bandit Hunt displays icon-only mobile response buttons in a centered encounter dialog with accessible skill names, avoiding wrapped multi-line labels. [1] `Companion Files/app.js`; [2] `Companion Files/ek-pig-pursuit.js`; [3] `Companion Files/bb-bandit-flip.js`; [4] `Companion Files/styles.css`.

## Bandit Hunt — trade road exploration

The seven fleeing-bandit WebP assets use cleaned sprite crops with their original canvas dimensions and asset paths.

- Begin at Camp in a 5×5 region. Resolve a location on the corresponding edge to open a new region to the north, south, east or west; a previously visited region is always reachable from its adjacent region. Coordinates and a return arrow identify travel; the current region is kept in memory for the active hunt.
- Flipped encounters, chain-sweep rewards and stolen prizes remain resolved for the entire hunt. No automatic replacement or repeat payout; adjacent rewards and pressure remain region-local. New terrain is generated on first entry. End Hunt and start another to generate a fresh map; leaving and reopening the tool within the same page retains the run, but full reloads do not.
- The same Counter Punch (1), Charging Strike (2), Tumble (3) and wildlife wait rules apply. A centered encounter dialog keeps artwork, timer and response controls visible. Streak pressure, lucky rewards, five payout tiers and cross-module earnings remain.
- A wrong response permanently forfeits that location and all still-hidden adjacent prizes; a timeout forfeits that location. Either also steals up to the encounter's base reward from net current-hunt earnings already credited to Storage Chest. The debit cannot exceed either net hunt earnings or the balance above the starting chest amount. Earned ducats from completed hunts remain protected. End Hunt records net earnings.
- Help and records are collapsible. The current hunt map is not included in persistent profile backups; existing lifetime records and balances remain compatible.

Sources: [1] `Companion Files/bb-bandit-flip.js`; [2] `Companion Files/reforge-simulator.js`; [3] `Companion Files/styles.css`; [4] `tests/bandit0315_map_browser_test.py`.

## Mastery records and evidence

Pig Pursuit persists lifetime completed runs, dodges, loot bags and best Hard survival separately from its twelve recent runs. Existing data supplies only a lower bound. AS/AG Frame Bowling persist independent strike, spare, streak, clean/bonus/perfect game and AG propagated field-chain records. See [achievement rules](11-ACHIEVEMENTS-AND-RECORDS.md).

## Responsiveness

Pig Pursuit avoids redundant HUD text writes; reward values are unchanged. Route fatigue is described below.

Frame Bowling updates drag coordinates immediately and batches arena painting to animation frames, flushing the final position on release. Pig Pursuit skips unchanged status and balance HUD writes.

## Pig Pursuit balance and falls

The HUD and arena display the correction arrow and exact WASD key(s); the direction is relative to the screen, not the pig's heading. Normal uses four cardinal directions and Hard also uses diagonals. Hold the indicated key(s) or point the balance stick in that direction, then release when centered. Each recovery gives a short neutral interval before a different direction is selected. Pressure rises independently of steering, even while standing still, and increases with speed; incorrect input can worsen it. At zero remaining balance the ride ends immediately, even with hearts, shield or obstacle invulnerability remaining. The completed survival result and earned rewards are saved normally. The rider leans around the fixed saddle instead of sliding off it; existing artwork is unchanged. [2]

## Pig Pursuit route fatigue

Travel through fresh ground to keep the pig moving. A half-second sample of recent coarse route cells detects prolonged circling, figure-eight repetition or standing still; cells expire after 120 seconds. Normal mode warns after six seconds without fresh ground and loses a heart after ten seconds, then one per four seconds of continuing repetition. Hard maze mode allows 24 seconds before fatigue damage (warning four seconds earlier). New ground resets the timer; new pickup spawns pause during warning. Existing movement, obstacle collision, reward values and historical records remain intact. [2]

## Source references

1. Bowling: [`frame-bowling.js`](../../Companion%20Files/frame-bowling.js).
2. Pig pursuit: [`ek-pig-pursuit.js`](../../Companion%20Files/ek-pig-pursuit.js).
3. Bandit Hunt: [`bb-bandit-flip.js`](../../Companion%20Files/bb-bandit-flip.js).
4. UI integration: [`app.js`](../../Companion%20Files/app.js).
