# Midir Companion 0.3.16b — Sacred Guardian Presentation

**Baseline:** 0.3.16a cumulative source. **Scope:** player-facing Oath Workshop copy and help organization. Existing Oath mechanics, thresholds, recommendations, equipment changes, snapshots and persistence formats remain unchanged.

## Changes

- Simplify instructions, remove redundant setup/checklist text, and clarify stat-entry reference meters.
- Shorten useful, optional/uncertain and capped buff recommendations while retaining their different meanings. Move technical cap assumptions into expandable help.
- Clarify Echostone setup, suggested rolls, reservations, reset behavior and validation messages. Shorten Enduring Melody, Persona, emergency preparation and cast feedback.
- Keep practice-rate assumptions and recorded cast details accessible under Snapshot details. Update revised English, Korean and Spanish copy and offline cache identifiers.

## Verification

- `tests/sg0316b_copy_browser_test.py` — PASS at 1200/390/320px; checks wording, expandable cap help, editors, selected translated labels, emergency/checklist copy and viewport bounds.
- Existing SG editor, stat-cap and Echostone browser regressions — PASS at 1200/390/320px.
- Core 17/17, general interactions 9/9, syntax and 110 offline paths — PASS.
- Physical-device use, comprehensive translation review and hosted cache refresh remain outstanding.

## Numbered source references

[1] `Companion Files/app.js` — Oath Workshop templates and player-facing messages.
[2] `Companion Files/i18n.js` — revised localized copy.
[3] `tests/sg0316b_copy_browser_test.py` — presentation regression.
[4] `service-worker.js` — offline cache version.
