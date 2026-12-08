# Debuff Academy

**Applies to:** Midir Companion 0.3.19a.

**Scope:** Current implemented behavior only. Historical changes are recorded in [`CHANGELOG.md`](../CHANGELOG.md).

## Learning modes

- Offers a field guide to nine effect categories, introductory lessons, flash cards and recognition challenges (including “New Debuff, Who This?”).
- Supports effect-icon and category learning; the content is intentionally distinct from imported combat-report proof.

## Progress and accuracy

- Practice feedback reflects the curated local registry. When imported reports do not contain an effect observation, absence of proof must not be treated as proof of a debuff application.

- In report analytics, observed enemy conditions and coverage remain valid regardless of selected players. In known partial-party reports, only directly recorded attacker IDs can grant personal debuff attribution; an ownerless condition is not assigned based on a uniquely visible nearby hit/use. Full-party and legacy-unknown evidence retain prior correlation rules.

## Source references

1. Academy views, curriculum and records: [`app.js`](../../Companion%20Files/app.js).
2. Icon registry: [`icons.js`](../../Companion%20Files/icons.js).
