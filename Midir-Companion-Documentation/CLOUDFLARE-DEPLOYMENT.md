# Arcana Companion — independent HTTPS deployment

The runtime is static and requires no GitHub login, backend, or cloud profile storage. The repository can stay on its existing account; share the public Pages URL instead of a repository link. This separates normal distribution, not source-level anonymity. The runtime still contains compatibility identifiers and optional Midir integration code.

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

Use a new output directory each time. Upload only its contents (or a ZIP of those contents) to the Direct Upload project, or deploy with `npx wrangler@4 pages deploy public --project-name YOUR-PROJECT --branch main` after authenticating. The separate clean runtime ZIP can be uploaded manually, but its blank host configuration intentionally supports only manual portable migration until configured. For hosted use, opening the deployed URL works without a configured portable destination.

Publish only when ready. If a new deployment has an issue, use the Cloudflare dashboard's rollback capability or deploy a verified prior source tree; do not roll back browser data blindly. An installed application's cached version may take a reload to update. No live deployment, HTTPS certificate issuance, GitHub secrets, or native installed-PWA test has been performed by this package.

References: [Cloudflare continuous deployment](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/), [GitHub release events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release), [Cloudflare HTML routing](https://developers.cloudflare.com/pages/configuration/serving-pages/).
