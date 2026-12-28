# Release validation — Horizon v0.1.0

- Clean npm ci: passed.
- TypeScript check and Vite production build: passed.
- Vitest: 7/7 tests passed (preferences, persistence, bookmarks, source filtering, ranking, URL checks, Worker demo endpoints).
- Playwright: 2/2 tests passed using headless Chromium (desktop navigation, briefings, bookmarks, search, source and voice management, theme and persistence; mobile menu, story dialog, responsive width).
- SQLite migration syntax and table creation: passed.
- Wrangler deployment dry-run: passed (assets and Worker bundle).
- Visually inspected 1440px desktop and 390px mobile screenshots.
- Remote deployment, real D1 binding, live RSS feeds, actual social posts, authentication and AI generation were not tested or activated. No account credentials were used.
