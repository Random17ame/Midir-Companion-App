# Explosive Vanguard — Tower Range Lab

**Applies to:** Arcana Companion 0.4.94b.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Current activity

- Experimental Explosive Vanguard training game featuring route/pressure management, towers, patrols, upgrades and Mana Shell resources.
- Its gameplay is a self-contained simulation with local saved progress and shared reward hooks where available.

## Current mobile inputs

- The patrol pad uses backward/forward buttons and is separate from map navigation.
- Every tower skill has a mobile activation button with a live cooldown readout. Skills remain dependent on owning a placed tower, a valid target, shells and cooldown.
- Tap to select towers; hold-drag or double-tap and choose an open location to relocate. Bought inventory towers can be placed by tapping **Place on map** and then a valid map location. Base, shop and inventory drawers support touch.
- Use two fingers to pinch zoom around their midpoint; on desktop the mouse wheel zooms around the pointer. Existing zoom and Fit controls remain.

## Limits

- Rates, damage and enemy rules are game-specific training mechanics. The Tower Range Lab is explicitly experimental and does not establish official Mabinogi skill performance.

## Beginner wave vitality

With the starter weapon, wave 1 enemies have 12 HP and wave 2 enemies have 17 HP to support learning tower placement. Subsequent waves continue using the weapon-relative scaling model, and advanced weapon tiers are not affected by this beginner-specific override. [1] `Companion Files/ev-defense.js`.

## Mobile first-wave onboarding and shop (current)

The four onboarding stages retain their required actions, but present concise touch-specific instructions. The tutorial docks to the lower battlefield edge on mobile, scrolls within a limited height when needed, and keeps its confirmation control visible. The mobile shop uses compact two-column tower choices inside an independently scrollable drawer. Tower prices, damage, saved campaign data and later-wave scaling are unchanged. [1] `Companion Files/ev-defense.js`; [2] `Companion Files/styles.css`.

## Mobile tutorial completion

When tutorial step 3 opens the Base Manager, step 4 now provides its own prominent **I understand — start playing** control inside that drawer, avoiding the previous overlap with the underlying fixed tutorial panel. Confirming finishes onboarding and closes the drawer automatically, making the Start Wave control available. Chromium mobile automation has completed all four steps and begun Wave 1 with normal clicks. Physical-phone pinch/tower-placement ergonomics remain unverified. [1] `Companion Files/ev-defense.js`, [2] `Companion Files/styles.css`.

## Tower challenge records

Actual cleared-wave records support a wave-10 three-tower minimalist challenge, one-tower clear, and per-map wave-50 milestones. The maximum concurrent tower count during each wave is tracked.

Hotbar and mobile cooldown labels avoid redundant text writes while the simulation continues at its existing cadence.

## Guided rotation, currencies and wave progression

Guided rotation is enabled for new campaigns and is toggleable in the battlefield header and Base Manager. It uses ready placed skills with the existing shared Mana Shell, pressure, targeting and cooldown rules, and recharges shells when needed. Disable it to use a custom circuit or manual casts. Existing custom campaigns retain their manual/automatic choice; enabling the custom Auto circuit disables guided mode. Recharge Shells is also available outside the Base Manager.

Gold and ticket balances remain prominent across shop pages. A ticket buys one tower of any price; campaigns start with three, waves do not generate tickets, and selling/refunding ticket-funded towers returns the original ticket. More can be purchased in Crom Bás Invaders (two per purchase). The ticket balance explains these rules on hover or keyboard focus. Arcana Link I–X purchases retain the same button and existing prices/bonuses.

The wave's enemy count, vitality and speed are snapshotted at its start, so mid-wave forging cannot change the completion target; remaining enemies are displayed in the battlefield header. The next wave uses the new tier. [1]

Tower Lab shows explicit active, paused, defeated and next-wave status. Starting a new wave clears a stale pause flag. Active-wave checkpoints retain the spawn plan, clock, surviving enemies and tower peak; navigating away or reopening a valid saved checkpoint pauses the same wave for resumption. Killed enemies do not move or leak before loot resolution. A simulation/display exception pauses with a diagnostic instead of silently halting. Customize skill keys independently of assigned towers; A/D stay reserved for patrol, and configured Q/E skills take precedence over canvas rotation shortcuts (rotation buttons remain available).

## Source references

1. Gameplay: [`ev-defense.js`](../../Companion%20Files/ev-defense.js).
2. Shell routing and achievements: [`app.js`](../../Companion%20Files/app.js).
