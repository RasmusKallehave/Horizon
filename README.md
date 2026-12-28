# Horizon v0.2 — Danish everyday news, global developments

Standalone React / TypeScript / Vite personal news dashboard, with an optional Cloudflare Worker and D1 RSS pipeline. No AI, LLMs, AI services or keys.

## New in 0.2

- Danish-first housing, cost of living, domestic politics, economy and transport. Worldwide climate, science, rights, humanitarian crises, diplomacy and conflict.
- Settings let you select a home country, home/Europe/world scope per category, and toggle a heuristic global significance override. The explicit World, Topics and Search views search all enabled sources, independent of homepage geography.
- RSS/Atom ingestion from a fixed allowlist, short plain-text publisher excerpts, real publication dates, source attribution and original article links. URL-based D1 deduplication and same-source normalized headline deduplication. No claim of independent corroboration or event clustering.
- One scheduled feed per five-minute tick; 11 feeds rotate in about 55 minutes if all ticks execute. Every source has independent status and last successful refresh. The client polls the read-only API every two minutes; Refresh rereads the database, not publisher feeds.
- Daily briefing uses up to five eligible original headlines from the current Copenhagen calendar day, ranked by recency, topic signals, editorial preferences and source filters. No generated summaries. Breaking is a *potential* priority feed, not verified breaking alerts.
- Archive reconstructs earlier days from available retained article metadata and current preferences, not immutable historical editions. Database retention target: 30 days; client sees at most the latest 500 records. Saved article snapshots persist in the browser after the feed rotates.
- Existing browser settings, bookmarks, theme, voices and history migrate automatically if deployed to the same origin; a different workers.dev hostname has different browser storage.
- Custom source entries are links pending review. X and Instagram remain manually curated links. No automated social scraping, authentication sync or geographic map.

## Installation / upgrading your existing GitHub repository

Download the ZIP and extract it **outside** your existing Horizon Git repo first. It contains the complete 0.2 source with lockfile and no node_modules, secrets, database state, build artifacts or .git.

In your existing local repository (use your actual path):

```bash
cd ~/Developer/Horizon
git status
git remote -v
git switch -c horizon-v0.2
```

If there are uncommitted changes, back them up/commit them intentionally first. Do not copy over your .git directory or any customized Wrangler configuration without review. If your checkout has a different location, adjust the command. From Finder, copy the extracted Horizon folder's contents into the existing repository (including .gitignore if needed); or use rsync without --delete from an extracted location you control:

```bash
rsync -av --exclude='.git' ~/Downloads/Horizon/ ./
git status
npm ci
npm test
npm run dev
```

This merges files, never deletes unrelated files, but replaces same-named release files. Review git diff before committing, especially wrangler.jsonc, if you previously configured a database or renamed your Worker. Node.js 22/24 LTS recommended. Vite development mode runs the explicitly labelled demo interface without a configured Worker.

```bash
npm run build
npx playwright install chromium
npm run test:e2e
git add .
git commit -m "Horizon v0.2: Danish-first live RSS news"
git push -u origin horizon-v0.2
```

Merge the branch into main after testing. No force pushes, new Git repository, or modifications to Notebook are needed.

## Re-create the deleted Cloudflare deployment

Use your existing Cloudflare account (no paid services required by design; check shared limits and terms). The default wrangler.jsonc deploys a demo-only Worker, named horizon-news. If that name conflicts with another Worker, change it before deployment. Ensure Notebook is not targeted.

```bash
npx wrangler login
npx wrangler whoami
npm run build
npx wrangler deploy --dry-run
npm run deploy
```

Wrangler prints the URL. This first deployment has live RSS disabled and no D1 resources. The GitHub repository can remain private; the Worker URL itself is public unless restricted.

IMPORTANT: Horizon is a private personal RSS reader. **Configure Cloudflare Access to restrict the entire Worker hostname (including /api/*) to your own login before enabling live feeds.** Check the workers.dev address or custom domain and API from a logged-out/incognito browser; confirm both deny access. Disable any other publicly reachable route. GitHub privacy does not protect the Worker. Cloudflare Access setup is account-specific; consult https://developers.cloudflare.com/cloudflare-one/access-controls/applications/ and https://developers.cloudflare.com/workers/configuration/routing/workers-dev/ . Do not enable live mode for public rebroadcast, do not bypass publisher blocks, and review source usage terms before enabling. The app does not itself enforce auth; the external Access policy is required for private hosting.

## Enable live collection, including D1

If you already created a D1 database for v0.1, list databases and reuse it only if it belongs to Horizon. If no database exists:

```bash
npx wrangler d1 list
npx wrangler d1 create horizon
```

Copy the Horizon database UUID. The helper adds the DB binding, LIVE_FEEDS=1 and one five-minute Cron Trigger to wrangler.jsonc. It refuses to overwrite an existing differently configured database. It changes only your project file, not Cloudflare remotely.

```bash
npm run configure:live -- PASTE_HORIZON_DATABASE_UUID
npm run db:migrate:local
npm run worker:dev
```

Local Worker may be visited at http://localhost:8787. The local database is initially empty, and dashboard feed status will be waiting. To simulate a scheduled tick locally, stop the previous dev server, run `npx wrangler dev --test-scheduled` and use the documented test endpoint `http://localhost:8787/__scheduled?cron=*/5%20*%20*%20*%20*`. The actual feed choice depends on UTC time. Your Cloudflare runtime may receive HTTP errors from publishers; this is surfaced in Settings.

**Only after you verify the private Access policy**, apply remote migrations and re-deploy:

```bash
npm run db:migrate:remote
npm run deploy
```

The existing migration 0001 creates the original schema; 0002 adds geography fields and source-health tracking. Wrangler tracks the applied migrations, so existing v0.1 rows survive. Do not use any command to delete/recreate the database if you want to preserve it.

After deployment, the first complete source cycle takes roughly 55 minutes plus Cloudflare Cron propagation time. Check Settings → Source registry, or inspect /api/health and /api/articles while authenticated. They report the database binding, feed mode and source statuses. Live mode shows an empty/error state (not demonstration topics) if the DB is empty or returns a 503.

To reconnect GitHub automation: use the Cloudflare dashboard's Workers & Pages / Workers Builds, connect the existing horizon-news repository, root directory repo root, npm run build, npx wrangler deploy, main branch. Review and commit wrangler.jsonc only after selecting the correct database and configuring privacy. Database UUID is not an API secret; never commit Cloudflare tokens. If Cloudflare requests selecting a paid plan, stop and inspect your account quotas. Free-tier CPU limits may be restrictive on large feeds; the bounded single-feed schedule is designed to minimize usage, not a guarantee of CPU/quotas on the remote account.

## Source allowlist and limitations

Configured feeds include DR Indland, Penge and Udland; TV 2; Danmarks Nationalbank Statistiknyhed and Analyse (primary sources); Arbejderen (party-affiliated journalism/opinion); The Guardian World; Democracy Now!; Global Voices; Mongabay. Reuters, AP, Danmarks Statistik, Information, Politiken and other registry entries remain candidate links, not actual ingestion integrations. Source switch controls affect your browser feed only, not scheduler requests.

DR and TV 2 addresses are published feed endpoints listed in third-party RSS directories; HTTP checks from the development environment returned 403. Cloudflare may also fail. No bypass or scraping is attempted. Guardian offers personal RSS subscriptions; use within its terms and protect your private reader. Democracy Now! and Mongabay advertise their feed services. Nationalbank feed URLs are from its official RSS page / frontend; both returned RSS XML. Arbejderen RSS was reachable. Global Voices RSS returned HTTP 200. Exact working results can change; not all feeds' licensing was verified for any broader redistribution. Never expose the live reader publicly without review or appropriate rights.

- https://www.nationalbanken.dk/da/rss-feeds
- https://www.theguardian.com/help/feeds
- https://www.theguardian.com/help/terms-of-service
- https://www.democracynow.org/pages/help/podcasting
- https://news.mongabay.com/topics/
- https://arkiv.arbejderen.dk/feeds
- https://developers.cloudflare.com/workers/configuration/cron-triggers/
- https://developers.cloudflare.com/workers/platform/limits/

Conservative safeguards: fixed fetch allowlist; matching HTTPS article domains; redirects checked; timeout, bounded response size and entry count; reject DTD/entity declarations; plain text only; date and URL validation; parameterized SQL; no public mutation endpoint. Only short publisher-provided descriptions are used (max ~240 chars), never full content or article-page scraping. Classification is a limited bilingual keyword/country heuristic, not NLP accuracy or evidence verification: multi-country/unknown geography and implicit context can be missed. The explicit World/Topics/Search views remain available for those stories. No source is assumed neutral.

## Verification

Run `npm ci`, `npm run build`, `npm test`, and `npm run test:e2e` for repeatable checks. Browser live-path tests use clearly fictional fixtures via mocked API responses, not fabricated production data. Actual remote deployment and runtime billing/authorization are not performed by this release.
