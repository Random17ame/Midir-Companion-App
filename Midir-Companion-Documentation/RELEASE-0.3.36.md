# Midir Companion 0.3.36 — Recent damage references and rotation shortlist

## Current changes

- Keep exact weighted ordinary and critical totals from recent recording groups. The minimum per-skill reference budget is 100 hits; expand to twice the largest retained recording contribution, evict oldest whole groups first and contract the budget when the largest group leaves.
- Retain up to three distinct live recording candidates for each character/Arcana, duration and mode. New or revised exports can challenge the candidates; surviving old winners use the current reference, not historical raw damage. Persist source/window coordinates and evaluated-source metadata in the profile and its backups. Keep the full historical award evaluator separate.
- Preserve original reports, legacy approximate reference behavior, separate archive medians and backup formats. Full evidence is still hydrated and reference summaries are transient. Shortlist windows require available structured source evidence; compact legacy archive winners stay in the archive path. Unversioned sources are reevaluated conservatively.

## Verification and limits

See [verification ledger](VERIFICATION.md). Rolling averages intentionally change normalized scores; previous exact all-history score digests are historical, not the expected output for this release. No physical-device or deployed PWA testing.

## Source references

1. [Application](../Companion%20Files/app.js), [rolling reference and shortlist regression](../tests/rotation0336_recent_reference_test.js).
2. [Combat worker](../Companion%20Files/combat-worker.js), [transport](../Companion%20Files/combat-worker-client.js), [worker regression](../tests/combat0332_worker_test.js).
