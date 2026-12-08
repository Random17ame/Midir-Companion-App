# Current design and verification principles — 0.3.23c

## Product and evidence contract

- Use the same dark palette and recognizable Mabinogi icons across desktop and mobile. Prefer compact on-screen controls, clear status cues, and optional expanded explanations over long default text.
- Keep training simulations separate from imported combat analysis. Treat missing actor/boss/debuff evidence as unknown, not confirmation.
- Desktop installation must preserve the portable entry point and profile; use explicit backup and restore consent, a fixed official HTTPS destination, guarded browser-local transfer, and a downloadable fallback. Native installation and update behavior require real-browser deployment checks. Hosted installation must preserve normal profile use, offer platform-specific fallbacks, avoid duplicate controls, and hide in installed display modes. iPhone/iPad backups are optional and restoration only when needed, because installed storage may differ.
- Keep saved identifiers and backup compatibility stable across releases. Preserve original imported files outside the browser for backup and legacy archive reactivation. A ZIP is a transport container, not new combat evidence; validate before committing and retain original HTML.
- New features must not silently change other games, simulators or the historical achievement ledger.
- Recording-wide auxiliary metadata must not expand a burst export’s achievement evidence beyond its actual window. Treat receiving a condition and performing the originating skill as separate actor roles. Preserve explicit renewal flags and distinct interval boundaries; observed duration is a lower bound, not proof of nominal duration. Never count an already-active marked buff at recording start as a newly observed renewal.

- Static skill and condition icons use the packed native-size RGBA atlas. Keep 4px transparent padding on every side, preserve dimensions and alpha exactly, and extract into standalone PNGs before any UI or canvas rendering. New icon migrations require exhaustive pixel/hash checks, disjoint gutters, and real browser decoding/representative view checks before retiring originals. Do not repack animation sheets, trim or rescale static icons as part of unrelated updates.

## Release versioning

- New features increment the numeric patch and reset the letter (0.3.23c → 0.3.24). Minor adjustments, fixes, visual and compatibility updates increment the letter (0.3.23c → 0.3.23d).
- Each completed cumulative release updates the visible version, archive name, shell/art cache IDs, current guide/index headers, versioned release notes, numbered-source changelog and verification record. Keep historical release/test identifiers and persisted schema versions intact.

## Documentation contract

- Keep the root and application READMEs concise launch, data-safety and source-navigation entry points; do not duplicate release history there. The documentation home indexes all existing release records; the feature map links all 23 numbered guides in one uninterrupted table.
- Living guides use one H1, a single current Applies to line and scope statement, topic-based headings and a final numbered source reference section. Preserve stable links, historical schema/test names and evidence provenance. Keep developer catalog spoilers out of the public-facing README and public release summaries.
- Keep the changelog concise, newest entries first, with numbered source references; never retroactively relabel past results. Verification distinguishes new execution, inherited results, limitations and failed or untested checks. Run the [documentation regression](../tests/documentation0323b_test.py) and [current-state contract checks](../tests/documentation0323c_contract_test.js) for every release. When changing evidence scope, duration, formulas, visibility or persistence, reconcile all affected guides and source-backed counts, not just version headers.

## Acceptance checks

1. Build passes JavaScript syntax and selected browser regression tests. Confirm local launcher and GitHub Pages paths remain valid.
2. Validate report imports including HTML/JSON/NDJSON, duplicate recognition, compact archives and backup restore. For large reports, check browser memory/quota and avoid claiming all devices can import the maximum permitted file size.
3. Test source-specific attribution and per-encounter Arcana decisions against contradictory or missing observations.
4. Test game mechanics independently of presentation: Theta timing/costs, Vertrag dash locked endpoints and giant quiet boundaries, and simulator inventory identity.
5. For phone changes, check narrow viewport controls and overlays, PWA caching and touch input. Browser-emulated tests do not prove physical-phone performance.
6. When a mobile engine gains new touch handling, check that its **hub route is actually reachable** from a phone; implementation alone is not sufficient. Update **affected current-state feature guides** and architecture references with each behavioral change; record the change history separately in `CHANGELOG.md`.

7. For Rotation Highlights rules, keep **cooldown floors**, **cast/action evidence**, **per-use hit budgets**, and **skill shapes/durations** separately identified. No zero floor is evidence of an actual zero cooldown; do not adopt training cooldown approximations as verified game values.

## Source and tests

- [Tests directory](../tests/) — regression scripts and browser checks.
- [Application source](../Companion%20Files/app.js) and module-specific source files linked from the feature guides.

- Prioritize functional controls in the narrow-screen first view; move secondary explanation into contextual help or below primary tools. Resolve overflow at its source rather than globally clipping the document. Preserve meaningful local scrolling, keyboard access and touch controls.

## Achievement evidence

Do not equate recipient strength with caster identity or aggregated buff uptime with overlapping timelines. Use union for equivalent music conditions. Keep normalized DPS thresholds distinct from raw damage. Self-reported Oath values are explicitly modeled, not independently verified. Preserve earned achievements and do not invent missing historical counters.

- Unrevealed secret achievements and disabled optional-feature achievements are absent from all player-facing counts and chapter navigation. Do not invent complete preparation or damage attribution from weak evidence. Sandbox activity is not a pass/fail test.

**Standing follow-up — Litany:** Before subsequent releases, check Korean sources for a verified recovery-to-Dissonance formula; replace the explicitly hypothetical default when supported, retaining legacy calibration. See [Litany guide](features/20-HARMONIC-SAINT-LITANY-DRAFT.md).
