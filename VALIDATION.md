# Horizon v0.2.0 validation

- TypeScript and Vite production build: passed.
- Unit tests: 25/25 passed (legacy state, geography and overrides, RSS/Atom handling, safe links, status writes, daily briefing, Worker API contracts).
- Browser tests: 4/4 passed using Chromium (desktop, mobile, live-style synthetic fixtures, geographic preference persistence, live failure behavior, saved snapshots).
- Fresh local Wrangler D1 migrations: both applied. Upgrade migration tested in SQLite with a v0.1 row retained.
- Wrangler deployment dry-run: passed using demo config and temporary live config with a synthetic D1 UUID. No remote resources created.
- Actual HTTPS feed retrieval + parser smoke test: seven endpoints returned RSS, with 119 valid recent entries at the time checked (Nationalbank statistical news 2, analysis 2; Arbejderen 10; Guardian 30; Democracy Now! 30; Global Voices 15; Mongabay 30). No retrieved stories are packaged. DR Indland/Penge and TV2 returned HTTP 403 here; DR Udland was not independently tested. These may behave differently on Cloudflare. No blocks were bypassed.
- Local Wrangler server startup failed with uv_interface_addresses system error in this managed environment; therefore a full local Worker/D1 HTTP integration and real Worker scheduled fetch were not verified. D1 migrations and API logic were separately tested. Remote Cloudflare deployment, scheduler CPU consumption, access policies, billing and user account authorization remain unverified.
- GitHub and Notebook were not modified.
