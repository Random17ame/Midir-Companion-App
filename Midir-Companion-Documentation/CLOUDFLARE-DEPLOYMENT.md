# Arcana Companion — independent HTTPS deployment

Ordinary gameplay is static and requires no GitHub login, backend, or cloud profile storage. Hosted Weekly Quests use an optional Pages Functions gateway. The repository can stay on its existing account; share the public Pages URL instead of a repository link. This separates normal distribution, not source-level anonymity. The runtime still contains compatibility identifiers and optional Midir integration code.

## One-time setup

1. Create a Cloudflare account and a **Workers & Pages → Pages → Direct Upload** project. Choose an available project name and note its actual HTTPS URL (including trailing `/`) and production branch. Do not connect a GitHub repository in Cloudflare. See [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).
2. Create an account-scoped API token with Cloudflare Pages Edit permission and copy the account ID. In GitHub, open the Companion repository's Settings → Secrets and variables → Actions. Create secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never put tokens in source, profile backups, or the public runtime.
3. In the Actions **Variables** tab, create `CLOUDFLARE_PAGES_PROJECT` (the project name), `ARCANA_HOST_URL` (the real HTTPS launch URL ending in `/`), and optionally `CLOUDFLARE_PAGES_BRANCH` (production branch; defaults to `main`). Verify the branch in the Cloudflare dashboard; deploying to a different branch would produce a preview instead of production.
4. Commit the complete cumulative repository contents, **including hidden `.github/workflows/deploy-pages.yml`**, to the Companion repository. Ensure GitHub Actions is enabled. Create a version tag `v0.4.1h` (or `0.4.1h`) on the intended commit, then publish a normal GitHub Release for that tag. Drafts, prereleases, and ordinary commits do not deploy. The tag must contain the workflow and match the version in the actual application; attaching a ZIP alone does not update the checked-out source. Future releases follow the same procedure.
5. Check the Actions job and Cloudflare deployment, then open the production URL in a fresh browser. Install, launch offline after caching, and verify profile restore and service-worker update before sharing with users. Existing GitHub Pages users must export their profile on the old origin and restore on the new one. Do not delete the old profile until verified.

The workflow checks out the release tag, validates a runtime-only staging tree, runs focused tests and deploys using Wrangler. It does not publish repository docs, tests, tools, private exports, Git metadata, or credentials. Developer-only QA triggers are replaced with a neutral compatibility stub in the public staging tree, not removed from the development source. Cloudflare-specific headers are emitted by the staging tool. There is no configured live URL in the source package until the publisher supplies one.

## Manual deployment / local validation

From the extracted repository, with Python 3.10+:

```sh
python tools/build-pages.py public --host https://YOUR-ACTUAL-PROJECT.pages.dev/ --release v0.4.1h
```

Use a new output directory each time. Deploy from the repository root with `npx wrangler@4 pages deploy public --project-name YOUR-PROJECT --branch main` after authenticating. Wrangler must discover the root `functions/` directory to include the Weekly Quests gateway; a dashboard drag-and-drop upload of static assets alone does not deploy Functions. For hosted use, opening the deployed URL works without a configured portable destination.

Publish only when ready. If a new deployment has an issue, use the Cloudflare dashboard's rollback capability or deploy a verified prior source tree; do not roll back browser data blindly. An installed application's cached version may take a reload to update. No live deployment, HTTPS certificate issuance, GitHub secrets, or native installed-PWA test has been performed by this package.

References: [Cloudflare continuous deployment](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/), [GitHub release events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release), [Cloudflare HTML routing](https://developers.cloudflare.com/pages/configuration/serving-pages/).

## Optional Weekly Quests

Configure the existing Pages project’s production service binding `EVENTS_API` to the existing events service. Keep the existing `ARCANA_HOST_URL`, project, branch and deployment credentials. The legacy `ARCANA_EVENTS_ORIGIN` repository variable is no longer read and can be removed. No separate public event-service URL is needed by the browser. Do not change the existing service configuration or publish administrative credentials.

The release workflow continues staging only runtime files and deploys with Wrangler from the repository root so it compiles `functions/api/events/[[path]].js`. The staged `_routes.json` invokes Functions only for `/api/events` and `/api/events/*`; ordinary static assets and offline play are unchanged. Cloudflare uses the same HTTPS origin. The GitHub Pages edition uses the configured official Cloudflare HTTPS gateway and the same public routes:

| Gateway path | Method | Service path |
|---|---|---|
| `/api/events/v1/current` | GET | `/v1/current` |
| `/api/events/v1/status` | GET | `/v1/status` |
| `/api/events/v1/participation?username=…` | GET | `/v1/participation` |
| `/api/events/v1/claims` | POST | `/v1/claims` |

Only exact method/path pairs are allowed. The gateway does not relay arbitrary headers, redirects, credentials or administrative paths; requests and responses are bounded and not cached. Status exposes only API version, mission count and reward capability flags. Participation and claims require backend support; the gateway does not award credit or enable claims independently. Missing service bindings fail gracefully. The gateway permits the exact publisher GitHub Pages origin in addition to its own origin, including a bounded POST preflight. This is not identity authentication or anti-abuse control. Before enabling claims, verify the backend's rate limiting and public response contract with the binding in place.

After release, check `/api/events/v1/status` for API v1, 172 presets and the actual claim capability, and `/api/events/v1/current` for the current event or `event:null`. Verify `/api/events/v1/admin/status` returns 404. A null event is valid when no weekly schedule is active. No change to the scheduler's publishing contract or D1 schema is needed for this gateway. Deploy the Cloudflare release before testing the GitHub Pages edition. Both editions share weekly award counts by username, while local profiles and attempts remain browser-origin specific. Do not submit test claims to the live service before the backend is ready.

### Release history

On production release publication, the workflow uses its read-only GitHub token and repository identity to collect all published release descriptions (including earlier releases, excluding drafts). It stages an offline release-history asset before deploying. No extra repository secret is needed. Editing an existing GitHub release description is reflected in the next production deployment. A locally extracted source package has a placeholder history; to populate it manually after publication, run `python3 tools/github-release-history.py "Companion Files/release-history.js" --repository OWNER/REPO --version 0.4.93m` from the package root.
