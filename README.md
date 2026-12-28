# Horizon v0.1

A personal, globally focused news dashboard. Progressive editorial preferences, transparent suggested sources, and a focus on underreported communities. This is a standalone project; it does not depend on Notebook.

## What works today

- Responsive editorial interface with a daily briefing preview, Breaking, World (region filtering), Discover, Voices, Topics, Progress, Saved, Archive and Settings.
- Search, story detail previews, bookmark toggles, reading history, source enable/disable, candidate source registration, curated profile or individual post links, preference sliders, and light/dark mode.
- Browser-local persistence. Everything in the initial feed is an explicitly marked **demonstration topic**, not live breaking news. Source homepages are suggestions, not evidence for the sample topics.
- A Cloudflare Worker and optional D1 schema. The Worker serves the Vite assets and exposes read-only /api/health, /api/articles and /api/briefings endpoints. The UI intentionally uses sample data for now, even when D1 is bound. The database starts empty.
- No AI service, API key, account synchronization, paywall bypass, unauthorized fetching or social scraping. X/Instagram links open at the original platform; there are no auto-imported posts or official embed integrations yet.
- Archive is a demonstration edition, not historical news. World uses a region browser, not a clickable geographic map. No authentication is implemented; anyone with the deployed URL can open the demo interface.

## 1. Run locally on macOS

Use Node.js 22 or 24 LTS (24 was used for development). Check with `node -v` and `npm -v`. If needed, install Node.js from https://nodejs.org/ or your existing version manager. Do not use sudo with npm.

Download and unzip the release. Move the included Horizon directory into your Developer folder through Finder, or unzip into an empty directory of your choice. Keep this separate from Notebook.

```bash
cd ~/Developer/Horizon
npm ci
npm test
npm run dev
```

Open the Local URL printed by Vite (normally http://localhost:5173). Press Ctrl+C to stop. If your folder is elsewhere, change the cd path; don't overwrite an existing project.

Production build:

```bash
npm run build
npm run preview
```

Optional browser test suite:

```bash
npx playwright install chromium
npm run test:e2e
```

Build first before running browser tests. Use CHROMIUM_PATH only if you already have a compatible executable outside Playwright's browser cache.

## 2. Create a separate GitHub repository

Create a new **empty private** repository, e.g. horizon-news, on GitHub (no initial README). Private GitHub does not imply a private deployed URL.

In the Horizon folder, check that the path is correct before using Git:

```bash
pwd
git init -b main
git add .
git status
git commit -m "Initial Horizon v0.1"
git remote add origin https://github.com/RasmusKallehave/Horizon.git
git push -u origin main
```

Replace YOUR_USERNAME. If the repository already exists locally, inspect git status and git remote -v first; do not overwrite or force-push. Never commit Cloudflare tokens or credentials. The .gitignore excludes local environment files and Wrangler state.

## 3. Deploy to Cloudflare Workers

The same Cloudflare account you use for Notebook can host this separate Worker. Use a unique Worker name if horizon-news is already taken by one of your projects; edit the name in wrangler.jsonc before deploying. Leave the existing Notebook deployment untouched.

Option A — CLI (simplest for first deployment):

```bash
cd ~/Developer/Horizon
npm ci
npx wrangler login
npx wrangler whoami
npm run build
npx wrangler deploy --dry-run
npm run deploy
```

Wrangler prompts for account access in the browser. Confirm it is your intended account. If prompted to choose a paid plan or add a paid resource, stop and inspect the configuration rather than accepting. The default Worker config has static assets only; no D1 database is required. Wrangler prints your workers.dev URL. Open it and also check /api/health, which must report mode demo and liveIngestion false.

Option B — GitHub auto-deployment: in Cloudflare's Workers & Pages dashboard, choose to create/connect a Worker from GitHub, select **horizon-news only**, and configure root directory at repository root, build command npm run build, deploy command npx wrangler deploy, production branch main. Cloudflare's interface and options may change. The repository includes wrangler.jsonc, so use Workers static assets instead of creating a separate Pages project. Enable the free plan only if available within your existing shared account limits.

The target is 0 DKK/month, not a guarantee of future pricing or quota availability. The demo has no scheduled tasks, database requirements or paid API calls. See https://developers.cloudflare.com/workers/platform/pricing/ and https://developers.cloudflare.com/workers/static-assets/ .

Privacy: deployment is publicly reachable by default even if the repository is private. Demo preferences and bookmarks remain local to each browser. Before adding private or synced data, configure appropriate access control (e.g. Cloudflare Access) and authenticate all private API routes.

## 4. Optional D1 backend scaffold

Skip this until you want to test database integration. It does not activate news ingestion.

```bash
npx wrangler d1 create horizon
```

Copy the database ID from the output. Add a comma after the assets object in wrangler.jsonc and add this property (replace the ID):
```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "horizon",
    "database_id": "PASTE_YOUR_DATABASE_ID_HERE",
    "migrations_dir": "migrations"
  }
]
```

Then run:

```bash
npm run db:migrate:local
npm run worker:dev
```

To provision the actual remote database after inspecting the account and database:

```bash
npm run db:migrate:remote
npm run deploy
```

The migration creates sources, articles, briefings, story clusters and the junction table. No example stories are inserted into D1. The Worker endpoints return empty lists, not fictional current reporting. Do not put personal/private information into these public endpoints.

## 5. Next release: real ingestion

1. Verify official RSS or API availability, terms, excerpt/thumbnail permissions, and source ownership; maintain a reviewed allowlist. Do not bypass paywalls or copy full articles without permission.
2. Add a scheduled Worker that accepts only approved feeds, enforces HTTP timeouts and response size limits, validates content/URLs, normalizes timestamps, deduplicates canonical URLs, and logs ingestion failures.
3. Populate D1 and connect the client to a clearly marked live feed. Track publication time, retrieval time, source attribution and provenance.
4. Cluster independent reporting and separate news, opinion, advocacy and primary statements. Never count reprints of a wire report as independent confirmation.
5. Introduce summaries with evidence links and uncertainty, cache them in D1 and check usage limits before enabling AI. Only label a story breaking when supported by actual current reporting.
6. Review authorized X/Instagram APIs and platform terms before adding automatic posts. Allow original links while ingestion is unavailable.

Further work: a genuine interactive map, real daily briefing schedules (Europe/Copenhagen daylight saving aware), historical archive, account authentication and device sync, source verification workflow, accessibility audit, and PWA support.

## Structure

- src/ — React, TypeScript, data models and CSS
- worker/ — Cloudflare Worker read-only API
- migrations/ — D1 schema
- tests/ — model and Worker unit tests
- e2e/ — Playwright browser checks
- wrangler.jsonc — Worker and asset deployment settings
- package-lock.json — reproducible dependency installation

Official references: https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/ ; https://developers.cloudflare.com/workers/static-assets/binding/ ; https://developers.cloudflare.com/d1/reference/migrations/ .
