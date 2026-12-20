# Suben los dos

Private, invite-only padel tracker for 4 friends. Will live at `subenlosdos.com`.
Mobile-first PWA: same codebase serves the website and the installable app.

**Current phase: local-only.** The app runs with `npm run dev`, data comes from JSON in `data/` through the repository layer, auth is faked. A local Supabase (Docker) holds the real schema, and the app reads and saves through it (`VITE_DATA_SOURCE=supabase`); editing and deleting come next (#39). No cloud infra until the `Deploy` milestone.

Read before working:

- **`docs/spec.md`**: what the app does, the game rules, the open ⚠️ assumptions.
- **`docs/engineering.md`**: how code is structured and written. **Follow it.**
- **`docs/design.md`**: tokens, components, assets (`assets/brand/`). Voice: **`brief.md`**.
- Why things are the way they are: **`docs/decisions.md`**. Add an entry for every non-obvious decision.
- How work flows (issues → branch → PR → preview → merge): **`docs/workflow.md`**. Follow it.

## Stack

| Layer         | Choice                                                                                                                                  |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend      | Vite + React + TypeScript (strict), `vite-plugin-pwa`                                                                                   |
| Hosting       | Cloudflare Pages (direct upload), deployed by GitHub Actions: PR → preview + staging DB; `main` → release, prod migrations, prod deploy |
| DB / Auth     | Supabase (Postgres + RLS + Auth): `staging` project (local + PR previews) and `production` project (`main`)                             |
| Auth methods  | Google OAuth only (v1). Email OTP is v2, only if Google fails in the iOS PWA. No magic links.                                           |
| Infra as code | Terraform in `infra/` (Cloudflare, Supabase, GitHub providers); state in Cloudflare R2                                                  |
| Releases      | semantic-release on merge to `main` → tag + GitHub Release; PR titles must be conventional commits                                      |
| Keep-alive    | Cloudflare Cron Worker pinging Supabase every few days (free tier pauses after 7 idle days)                                             |

## Rules

- **Work like a senior engineer** (`docs/engineering.md`): one clear responsibility per file (no monoliths, no pointless one-liners), pure tested domain logic, thin UI, data and auth behind interfaces, no magic values: rules in `src/config/`, every string in `src/copy/es.ts`, styling via tokens. Reuse when it pays; don't over-engineer.
- **All UI copy is Spanish.** Code, comments, commits, docs in English.
- **Mobile-first, one-handed.** Design for a phone at the court; desktop is a bonus.
- **PWA constraints:** no reliance on the browser back button (installed iOS app has none) — every screen has in-app navigation; respect safe-area insets; cache only the app shell, always fetch data live; show an "update available" prompt rather than silently serving stale builds.
- **Permissions:** everyone signed in can read; only the admin (`players.role = 'admin'`) can insert/update/delete. Enforced by RLS, never only in the UI.
- **Schema changes only via migrations** in `supabase/migrations/` (committed). Never edit schema in the dashboard. Regenerate TS types after each migration. The deploy pipeline applies them (staging on PR, production on merge, before the new code goes live); don't push them by hand.
- No signups: users are invited from the Supabase dashboard.
- **Infra changes only via Terraform** in `infra/` (never click-ops in dashboards, except the documented manual steps). `terraform apply` is always a deliberate, confirmed step.
- `.claude/settings.json` is shared: only project-wide rules go there. Personal preferences go in `.claude/settings.local.json` / `CLAUDE.local.md` (gitignored).
- **Supply chain:** pin GitHub Actions to full commit SHAs (`@<sha> # vX.Y.Z`), npm deps exact + lockfile, CI uses `npm ci --ignore-scripts` and local binaries, never `npx <remote pkg>` in CI. Updates come via Dependabot (7-day cooldown).
- GitHub: use the `gh` CLI. Git transport is SSH.

## Domain model

See `docs/spec.md` §2 (players, matches with sets; winner derived, never stored).

## Commands

Node 26 (`.nvmrc`; `nvm use`). Install with `npm ci --ignore-scripts`.

| Command                                              | What                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                                        | Local dev server (http://localhost:5173)                                |
| `npm run check`                                      | Everything CI runs: format check, lint, typecheck, tests, build         |
| `npm run format`                                     | Prettier write                                                          |
| `npm run lint` / `typecheck` / `test` / `test:watch` | Individual checks                                                       |
| `npm run build` / `preview`                          | Production build (with service worker) and local preview                |
| `npm run icons`                                      | Regenerate PWA icons from `assets/brand/icon-source.png` into `public/` |

### Local database

Needs Docker running and the Supabase CLI (pinned version: see `docs/decisions.md`).

| Command                      | What                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `supabase start` / `stop`    | Local stack: API http://127.0.0.1:54321, Studio http://127.0.0.1:54323        |
| `supabase db reset`          | Rebuild the local DB: all migrations, then `supabase/seed.sql`                |
| `npm run db:seed`            | Regenerate `supabase/seed.sql` from `data/*.json` (then `db reset`)           |
| `npm run db:test`            | Database tests (`supabase/tests/`, pgTAP): access rules and integrity         |
| `npm run db:types`           | Regenerate `src/supabase/database.types.ts` after a migration                 |
| `supabase migration new <n>` | New migration file. Run it with `</dev/null` from scripts: it waits for input |

Local logins: `<miguel|nete|alvaro|maxi>@subenlosdos.local`, password `suben-local` (Miguel is admin). Local only.

**Run the app on the local database:** in `.env.local` set `VITE_DATA_SOURCE=supabase`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (from `supabase status`) and `VITE_DEV_LOGIN_PASSWORD=suben-local` (adds «Entrar como …» buttons). Without them the app uses the JSON data and the fake login. Integration tests against the local database: `SUPABASE_IT=1 npx vitest run integration`.

## Backlog / status

Tracked in GitHub Issues: milestone `v1` = working local app; milestone `Deploy` = cloud infra + pipeline; label `later` = parked ideas. Parked for later: El Sorteo randomizer extras (sides, serve, golden point, 1-0 head start, beers), push notifications, offline score entry.
