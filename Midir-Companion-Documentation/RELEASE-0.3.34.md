# Midir Companion 0.3.34 — Expanded deferred features and lightweight startup

## Current changes

- Extend dependency-aware loading to Pig Pursuit, Bandit Hunt, Cutting Chorus, Frame Bowling and the Litany calculator. Nine feature scripts are deferred; shared economy and Ogham modules remain eager. Retain offline cache and full progress/backup preflight.
- Make lightweight Settings startup available to both modes, retaining the default Vault launch and advanced-only recording browser.
- Preserve all game rules, scoring, dates, stored progression, backup limits and formats.

## Verification and limits

See [verification ledger](VERIFICATION.md) and [current feature map](CURRENT-FEATURES.md). Actual injected Chromium route and retry checks, saved progress, localization and storage/worker regressions passed. Native-device startup/RAM, offline deployment, full gameplay and native storage remain unverified. Full cross-record hydration, synchronous archive/import-specific work and remaining backup limits are still open.

## Source references

1. [Feature loader](../Companion%20Files/lazy-features.js), [app](../Companion%20Files/app.js).
2. [Expanded route regression](../tests/lazy0334_routes_browser_test.py), [retry regression](../tests/lazy0333_browser_test.py).
3. [Worker parity](../tests/combat0332_worker_test.js), [restore regression](../tests/backup0329_restore_test.js).
