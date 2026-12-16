# 0.4.19a — Same-origin Weekly Quests gateway

- Hosted Weekly Quests use a same-origin Pages Function backed by the existing events service. No separate service hostname is needed by the browser.
- Existing release-driven Pages deployment, local attempts, achievement catalog, profiles and offline gameplay are preserved.
- Event retrieval works with the existing schedule-only service. Reward claims and synchronization require backend support and remain unavailable until the service reports readiness.

See [deployment setup](CLOUDFLARE-DEPLOYMENT.md) for binding and verification instructions.
