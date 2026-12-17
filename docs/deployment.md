# Cloudflare deployment plan

## Flow

```mermaid
flowchart LR
  PR[Pull request] --> CI[Install, validate, build, browser checks, dry run]
  MAIN[Push or manual run on main] --> CI
  CI -->|main only, success| ART[Store tested dist artifact]
  ART --> PROD[production environment]
  PROD --> CF[Wrangler deploy to duostacks Worker]
  CF --> DOMAIN[duostacks.dev after domain setup]
```

The workflow is `.github/workflows/check.yml`. Pull requests, including fork contributions, run checks without Cloudflare secrets. Only successful builds of `main` in `Divya1173/duostacks` can reach the deployment job. Manual runs from other branches validate without deploying.

The deployment downloads the exact `dist/` artifact from the validation job. It does not rebuild the website. Production deployment jobs are serialized and an active deployment is not cancelled by a newer one. Failed builds or tests prevent deployment. Failed browser checks upload diagnostics for seven days.

## One-time setup

1. In [repository settings](https://github.com/Divya1173/duostacks/settings/environments), create an environment named `production`. Restrict its deployment branches to `main`. You can optionally require your approval for deployments; without that setting, successful main builds deploy automatically.
2. Create a Cloudflare API token using the **Edit Cloudflare Workers** template, restricted to the intended account and applicable zone. Use an API token, not the global API key. [Cloudflare CI authentication](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
3. Add these **environment secrets** to `production`:

   | Secret | Value |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | Your scoped Workers deployment token |
   | `CLOUDFLARE_ACCOUNT_ID` | The account containing your Worker |

   Enter the values directly in GitHub settings; do not commit them or paste them into documentation.
4. Commit and push the project to `main`, or merge a pull request. Open the **Actions → Website CI and Cloudflare deployment** run to watch checks and deployment. You can also use **Run workflow** with `main` selected.
5. After the first successful deployment, open the `duostacks` Worker in Cloudflare. Its `workers.dev` address is disabled by `workers_dev` in `wrangler.jsonc`, so the site is reachable once the custom domain is attached.
6. Add `duostacks.dev` under **Settings → Domains & Routes → Add → Custom Domain**. Cloudflare provisions the DNS record and certificate. Configure a redirect from `www.duostacks.dev` preserving path and query if you want the www hostname too. [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
7. Check the homepage, resume, print dialog, and a nonexistent route on the public domain.

Use this workflow as the deployment owner. If you previously connected Cloudflare Workers Builds to this same Worker, disable its automatic builds to avoid two independent systems publishing the same project. No Cloudflare Git integration is needed for GitHub Actions.

## Contribution and release process

- Contributors open pull requests; validation must pass before merging.
- Configure a GitHub branch ruleset for `main` requiring the **Validate website** check. The workflow supplies the check; it does not configure repository branch protection.
- Merge to `main` to release. The workflow uses Node 24 from `.nvmrc` and dependencies from `package-lock.json`.
- The first deployment creates or updates the Worker named `duostacks`. The workflow does not create DNS routes, attach domains, or manage Cloudflare account settings.

## Rollback

Revert the offending commit with a new pull request and merge it to `main`. The same validation and deployment process publishes the reverted content. For an urgent recovery, use the Worker's deployment history in Cloudflare to restore a known-good version, then revert the source change so Git and production agree.

## Validation limits

Local build, browser checks, and Wrangler dry run validate the project without credentials. Actual token permissions, GitHub environment settings, hosted workflow execution, and public-domain routing can only be confirmed after setup and a real deployment.
