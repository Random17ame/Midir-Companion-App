# Feature guide index — 0.3.23c

Use [CURRENT-FEATURES.md](CURRENT-FEATURES.md) for the complete index of all 23 numbered current-state guides. These are not per-feature development logs.

- Each guide has one H1, the current **Applies to** version, a scope statement, topic-based sections and a final source reference section. Source names and historical test identifiers remain stable; historical compatibility behavior is described where it still affects current users.
- When changing a feature, update its guide and affected architecture/evidence references, verification notes and concise numbered-source changelog. Release-specific history belongs in `RELEASE-<version>.md` and [CHANGELOG.md](CHANGELOG.md), inside this directory, not in the root or application README.
- Keep test execution status distinct from historical results. Do not present estimates, proposed producer fields or simulated values as verified live-game mechanics.
- Check local links, complete guide coverage, version markers and source references with [documentation regression](../tests/documentation0323b_test.py).

Use the [current-state audit](CURRENT-STATE-AUDIT-0313A-0323B.md) as a model for reconciling superseded rules across releases.

The [Rotation Highlights skill-rule inventory](ROTATION-SKILL-RULES-INVENTORY.md) separates encoded cooldown/shape budgets from unverified live-game behavior.
