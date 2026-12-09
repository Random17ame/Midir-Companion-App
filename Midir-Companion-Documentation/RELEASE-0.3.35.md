# Midir Companion 0.3.35 — Weighted references and background imports

## Current changes

- Pool exact ordinary/critical sample totals and counts per recording; reconcile overlap using existing recording identity and absolute hit timestamps. Materialize encounter scratch separately; preserve scores, dated evidence and historical archive medians.
- Use a disposable canonical parser worker for individual report parsing and a canonical combat worker for archive rotation extraction, including Standard preparation. Guard conflicting archive operations and retain portable/failure fallback.
- No new durable reference index, schema or backup limit change. Full-library hydration and worker evidence copies remain.

## Verification and limits

See [verification ledger](VERIFICATION.md). Weighted 47+3 sample example, simultaneous-hit multiplicity, full scoring digest, supplied burst and full report fixtures, and actual Node worker parity passed. Native browser/device performance, hosted PWA, bounded-memory cross-record analysis and comprehensive mobile testing remain open.

## Source references

1. [App](../Companion%20Files/app.js), [weighted reference regression](../tests/rotation0335_weighted_reference_test.js).
2. [Parser worker](../Companion%20Files/import-worker.js), [parser worker regression](../tests/import0335_worker_test.js).
3. [Combat worker regression](../tests/combat0332_worker_test.js), [scoring parity](../tests/rotation0331_range_test.js).
