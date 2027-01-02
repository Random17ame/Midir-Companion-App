# Rotation Crafter and Arcana practice

**Applies to:** Arcana Companion 0.4.94b.

**Scope:** Current implemented behavior only. Historical changes are recorded in [CHANGELOG.md](../CHANGELOG.md).

## Play and configuration

- Arcana Simulators provides a Rotation Crafter for practicing skill order and pacing with configurable controls, selected target scenarios and Arcana-themed art. The exercises are separate from imported combat-data analysis.

## Specialized activity links

- Arcana pages connect to dedicated activities, including Subject Theta, Sacred Guardian Oath tools, Crom Bás Invaders and other Arcana-specific training. Distinct character and action sprites are bundled locally.

## Scope

- When recorded damage estimates are enabled, Crafter reuses the current bounded Rotation Highlights result and compact skill-name mapping rather than loading all detailed reports again.

- Practice cooldowns, timings and damage feedback are training representations. Do not treat simulated outputs as live game telemetry or evidence of actual combat success.

## Mobile Rotation Crafter controls

On touchscreens, the hotkey bar is laid out in six columns per row and the Skills drawer opens from the bottom of the screen. Drag a skill tile to a hotkey slot, or tap a skill and then tap a slot. Existing assigned slots can be dragged to move or swap skills, and long-pressed during setup to clear the slot. During an active practice session, tap a populated hotkey to cast; hold and release it for charged skills. Touch inputs use the same cooldown, combo-stage, and charge behavior as keyboard shortcuts. The desktop key layout and drag-and-drop remain available.

**References:** `Companion Files/app.js` (`craftTouchBind`, `craftKeyDown`, `craftKeyUp`, `craftAssign`, `craftMove`); `Companion Files/styles.css` (mobile `.craft-layout` rules). Physical-device gestures still require verification.

## Untimed sandbox practice

Rotation Crafter is an untimed sandbox. Begin/Finish are inside the activity; cooldowns, action locks, gauges and skill interactions still apply. Completed nonempty sessions and accepted actions are recorded per Arcana on Finish. Active practice sums inter-action gaps of at most 15 seconds; idle gaps longer than that do not count. These are practice achievements, not wins or flawless completion.

Leaving Crafter through the hub, primary navigation or sidebar finishes the current practice under its original Arcana, stops its timers and retains the usual session credit. Confirmed prestige notifications can display after Finish.

When recorded references are being prepared, the practice interface remains available and estimated damage shows a pending dash. Existing sessions keep their captured reference. The Arcana reference menu does not run evidence calculations merely to list available routes.

The live next-action display and damage estimate reuse unchanged results across timer ticks. A newly accepted action or changed damage reference refreshes the estimate.

The keyboard-binding editor is independent of skill placement and sequence presets. First-row defaults are 1–=; the upper twelve stable slots are unbound until configured. Old F-key assignments remain in their original slots, including saved rotation steps. Letters and punctuation are supported; duplicate keys are disallowed and unbound slots remain usable by touch. The first three bindings are used for Brawler combo shortcuts. Edit bindings before starting practice.

## Blazing Brawler combo and critical-reset reference (0.4.49)

The Crafter already models three Fighter/Ignite choices at the next combo stage: Charging Strike → Spinning Uppercut → Pummel; Focused Fist → Somersault Kick → Drop Kick; Ignite: Flurry of Fists → Ignite: Cyclone Drive → Ignite: Hammerblow. Its optional equipment critical reset is 50% per qualifying critical hit and resets Fighter skills only, not Arcana Ignite skills. Link 5 Ignite critical hits independently reduce currently cooling Ignite and Combo skills by 20% of configured full cooldown per hit. Both Ignite and Combo critical hits refresh Tumble. Pummel and Somersault Kick always use three hit checks. Pummel's rapid-input exercise is separate from the hit checks. See `craftFire`, `BB_CHAIN`, `craftGearControls` and the in-app rotation reference in `rotation-reference.js`.

The Forgotten Bastion has its own progressive dungeon-only relic (30% → 50% → +1 percentage point per rank up to 100%) applied conditionally to combo critical hits. It does not alter the Crafter's equipment settings or recorded skill evidence; see [Dungeon skills](../ARCANA-DUNGEON-SKILLS.md#0449--forbidden-alchemist-melodic-puppeteer-blazing-brawler).

## Source references

1. Crafter and Arcana routing: [`app.js`](../../Companion%20Files/app.js), [`rotation-reference.js`](../../Companion%20Files/rotation-reference.js), [`rotation-skill-icons.js`](../../Companion%20Files/rotation-skill-icons.js).
2. Local artwork registry: [`icons.js`](../../Companion%20Files/icons.js).
