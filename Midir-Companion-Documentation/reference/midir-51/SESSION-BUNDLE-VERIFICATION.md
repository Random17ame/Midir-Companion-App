# Session bundle verification — Midir 49.a

Cumulative baseline: Midir 49. The current release removes the data-only producer option and adds lossless ZIP compression. Fixtures are fictional nonempty synthetic combat summaries passed through the actual production exporter, not live captures. The legacy NDJSON is a separate identity algorithm vector.

| Check | Result |
|---|---|
| All eleven frontend regression suites | Passed (`npm test`, using available TypeScript 5.8.3) |
| Single/multiple/128-session ZIPs, 6,000-hit entry, identical titles and timestamps, Unicode, large string IDs, distinct Arcana, historical missing streams | Passed |
| Repeated/overlapping exports, scope variants, revision detection, stable IDs, hash-unavailable branch | Passed |
| Native raw DEFLATE, STORE fallback without API or raw format support, STORE for non-beneficial compression | Passed in Node 22.16 native CompressionStream |
| ZIP local/central methods and sizes; independent raw inflation; exact compressed vs STORE entries | Passed |
| Single ZIP report vs individual HTML, byte-for-byte | Passed |
| Comparison with original Midir 49 fixture HTML and JSON | Passed: every payload field equal except exporterVersion 49 → 49.a, viewer byte-for-byte equal |
| Independent Python zipfile CRC, manifest JSON Schema, entry membership, SHA-256 and identity/scope validation | Passed for nine fixtures (eight manifested including the historical 49 JSON bundle) |
| Offline Chromium extracted report content | Rendered exact HTML bytes via content injection; title, controls, Unicode player, encounter and damage totals present; no page errors or HTTP(S) requests. Direct file:// navigation blocked by environment policy. |
| Targeted strict TypeScript export module check and modified Vue script syntax | Passed; not a complete Vue template typecheck |
| Full production build | Blocked by unchanged Node security gate: local 22.16.0; required patched 24.22.1 or 26.12.1 |
| Integrated Go suite / saved-session lifecycle | Not rerun: no Go source changes; required Go 1.24.4 unavailable (toolchain download fails) |
| Installed Midir UI, real game recordings and Companion 0.3.13 importer/viewer | Not tested; separate supported-toolchain and Companion validation required |

## Measured archive sizes

Identical HTML reports, manifests, hashes and entry paths, using the same inputs and exporter version. Compression is applied at export time only.

| Sample | STORE bytes | DEFLATE bytes | Reduction |
|---|---:|---:|---:|
| Three sessions | 206,128 | 60,085 | 70.9% |
| 128 sessions (including 6,000 hits in one) | 10,040,895 | 2,622,211 | 73.9% |

These are synthetic archive results, not measured compression CPU cost or expected performance for every recording. Independent extraction verifies no viewer or evidence bytes are lost. No dependency or build security gate changed. No backend or combat analysis changes in 49.a. The 49 baseline's isolated Go identity/header tests passed, but integrated lifecycle verification remains outstanding. The original 49 JSON fixture is provided only for explicit legacy support/rejection testing.

## 49.b viewer regression

Cumulative baseline 49.a. The browser regression uses fictional exporter-generated sessions, not live recordings. All eleven frontend suites passed. The optional `MIDIR_BASELINE_FRONT` comparison against the actual 49.a source checked every JSON field except the exporter version, including the two-Saint Pall fixture. All individual/ZIP parity and manifest/hash assertions passed. Chromium with a 390×844 mobile viewport and real touchscreen taps verified tooltip content, selection, persistence through pointer leave, outside dismissal, scoped Pall intervals (51 seconds union for the session, 27 seconds for the boss), overlay reset on scope changes, and missing-evidence disable behavior. The same portable-report tests passed in a sandboxed `srcdoc` iframe. Both side-by-side and overlay burst comparisons retained hit tooltips on touch. This is not validation of iOS Safari, the actual Companion app, real Pall recordings, or the full production build. No Go source changed.

Reproduce with the installed frontend test dependencies: from `front/`, run `MIDIR_BUNDLE_FIXTURES=/tmp/midir-fixtures npm test` (or set the variable for your shell), then `python tests/report-touch-browser.py /tmp/midir-fixtures <path-to-midir-burst-comparison-preview.html>` using Python Playwright and Chromium (`CHROMIUM_PATH` optionally overrides the executable). The burst regression generates the preview beside the source directory.

## Midir 51 — Split Report / Private verification

- All eleven frontend suites passed with `MIDIR_BASELINE_FRONT` pointing at the unmodified Midir 50 source. Unmasked full-party payloads matched baseline except exporter version. New tests cover multi-player selection, independent masking, original Companion and hit/activation/observation evidence parity, stable identity, recording-local ID changes across batch sessions, missing players, all-private, single/bulk byte equality and ZIP hashes.
- Independent Python ZIP CRC and local manifest JSON Schema validation passed on all generated test archives. Synthetic fixtures only.
- Offline mobile Chromium: private split report labels, actual scatter touch tooltip, skill highlight, hide/restore and encounter/target-scope masking passed for both standalone and sandboxed iframe. The final iframe harness uses DOM click handlers for skill/minimize/restore controls to avoid touch interception in the test viewport; initial standalone taps also passed. All-private masking passed.
- Full Vue/production build not run: Node v22.16.0 fails the existing security baseline. No Go changes; Go regression suite not rerun. Installed Midir dialog interaction and Companion importer/viewer remain to be tested.
- Music timeline not implemented: existing saved condition intervals include 192 Vivace, 193 March Song, 680 Battlefield Overture and 681 Enduring Melody. Current percentage mappings cover only `MCMBAMAX` for 680 and `LSMA`/`MFCP` for 192. Saved replay currently ignores condition enables when the same condition is already active, even if metadata changed; validate replacement handling and unknown metric mappings with sanitized evidence before displaying a time-resolved magnitude. No capture or reconstruction changes in this release.
