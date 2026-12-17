# DuoStacks

A content-first portfolio for Divya Mohan, built with Astro and TypeScript and ready for Cloudflare Workers Static Assets. An interactive stack of skill layers, reusable profiles, and no database or login service.

## Run locally

Use Node 24 LTS, as specified in `.nvmrc` (for example, `nvm install && nvm use`). Then:

```sh
npm ci
npm run dev
```

Open the local address printed by Astro, normally http://localhost:4321.

```sh
npm run build          # Validate profile data, type-check, and generate dist/
npm run preview        # Preview the production build
npm run deploy:check   # Validate the Workers deployment without publishing
```

Browser checks: run `npx playwright install chromium`, then `npm run test:e2e` after building. To use an existing Chrome installation instead, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable. Checks cover responsive overflow, route links, project expansion, print controls, canonical URLs, and sitemap output. GitHub Actions runs the build and browser checks on pull requests.

## Edit content

Edit `src/content/profiles/divya-mohan.json`. Content is validated by `src/content.config.ts` during the build. Templates live in `src/components/`, page metadata in `src/layouts/Base.astro`, and styling in `src/styles/global.css`.

- `/`: Divya’s portfolio.
- `/resume/`: Full resume, including Print / Save PDF.
- `/people/divya-mohan/`: The same profile at its permanent people URL.
- `/people/divya-mohan/resume/`: The profile’s full resume.
- `/sitemap.xml`: Generated list of canonical pages.

The original source PDF is not committed: it contains a phone number whose publication has not been confirmed. The web resume uses email and LinkedIn. Print / Save PDF opens the browser’s print dialog, where visitors can save the current resume as a PDF. It does not download the original file.

Employment dates, outcomes, and certification dates are transcribed from the supplied resume. Confirm the current employer, metrics, and credentials before publishing. AWS credentials with a listed end date of 2025 are marked previously earned. See [official credential metadata](docs/certifications.md) to add verification links, credential IDs, and certificate documents.

## Add another person

1. Fork the public repository, or create a branch if you are a collaborator.
2. Copy `src/content/profiles/divya-mohan.json` to `src/content/profiles/your-name.json`.
3. Replace **all** personal content with your own. Keep the schema’s required fields; use empty arrays for optional lists that do not apply. Use a lowercase, hyphen-separated filename.
4. Run `npm run build` and check `/people/your-name/` and `/people/your-name/resume/` locally.
5. Open a pull request. The repository owner reviews and merges it before deployment.

No template edits or new routes are needed. The root homepage remains Divya’s. Canonical tags prevent Divya’s duplicate people URLs from competing with the homepage and root resume.

Only add details and material you intend to publish. Everything committed to a public repository is publicly readable. Deployment credentials belong in Cloudflare or CI secrets, never content files. Contributors do not need Cloudflare access.

The tagline, experience introduction, and contact introduction are profile data too. Each `skills` group is one layer of the homepage stack: `label` is its short button name (12 characters at most) and `summary` is the text shown when it opens. List the foundation layer first; it is drawn at the bottom. A project’s optional `metric` is its large figure (8 characters at most). Shared headings currently follow an engineering portfolio theme.

## Deploy to Cloudflare

This is a static site. `wrangler.jsonc` serves `dist/` through Workers Static Assets; there is no server runtime or SPA fallback. Unknown URLs use the generated 404 page.

### GitHub Actions CI/CD (recommended)

Pull requests run validation, build, browser checks, and a deployment dry run. Successful pushes to `main` deploy the exact tested build through the `production` GitHub environment. Manual deployment runs are also supported on `main`.

See [the deployment plan and setup guide](docs/deployment.md) for secrets, domain setup, branch rules, and rollback. Configure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub production environment secrets. Do not also enable Cloudflare automatic Git builds for this Worker.

### Manual deployment

```sh
npx wrangler login
npm run deploy
```

The repository does not attach domains automatically. Verify the result, then add the custom domain in Cloudflare. A dry run does not publish or authenticate your account.

## Future content

Blogs and videos are intentionally absent from launch navigation until there is real content. Add a validated Astro content collection for Markdown posts later, with author IDs referencing profiles. Video posts can include a title, description, thumbnail, and embed URL. No CMS is required for this Git-based workflow.

The `design/` directory contains the earlier conversation mockup and an archive of the previous interface (`previous-ui.tar.gz`); it is not shipped by Astro.

## Dependency audit

The online audit at setup reported four moderate transitive advisories in Astro’s SVG optimization dependency chain (`svgo` / `css-select` / `css-what`). These packages run during builds; this deployment serves generated static files. No forced major-version overrides have been applied. Review upstream fixes when updating Astro, and do not accept unreviewed SVG assets from contributors.
