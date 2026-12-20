# Decisions

Newest at the bottom. Format: context → decision → why → alternatives rejected.

---

## 2026-12-19 — App type: mobile-first PWA

- **Decision:** One web app, installable as a PWA. No native/app-store builds.
- **Why:** Install from the browser (iOS Safari "Add to Home Screen", Android Chrome "Install"). Same URL works on desktop. PWA bits (manifest + service worker) added from day one; cost is small, retrofitting navigation/layout later is not.
- **Constraints adopted:** in-app navigation (no browser back button in installed iOS app), safe-area insets, cache app shell only, online-only data, explicit update prompt.

## 2026-12-19 — Hosting + backend: Cloudflare Pages + Supabase ("option B")

- **Decision:** Static frontend on Cloudflare Pages; Supabase for Postgres, Auth and RLS.
- **Why:** Domain is already on Cloudflare → no cross-provider DNS. Free, preview URL per PR. Supabase gives auth, an auto-generated API and row-level security with almost no backend code.
- **Rejected:**
  - _A — Vercel + Supabase:_ works fine, but adds a provider and DNS-only (grey-cloud) record juggling for no gain. Vercel Hobby is non-commercial only (fine here, but irrelevant now).
  - _C — all Cloudflare (Pages + Workers + D1 + Access):_ never pauses, but means hand-writing an API, and Cloudflare Access login is clunky inside an installed PWA (redirect to another domain, sessions max ~1 month).
- **Known limit:** Supabase free projects pause after 7 days without activity. Mitigation: Cloudflare Cron Trigger Worker that queries the DB every few days.

## 2026-12-19 — Auth: Google + email OTP code, invite-only

- **Decision:** Google OAuth as primary, 6-digit email OTP as fallback. Public signups disabled; the 4 users are invited.
- **Why:** Sessions persist (refresh tokens rotate, no expiry by default) → log in once per device. Google = one tap, no email rate limits. OTP covers the case where the OAuth redirect misbehaves in an installed iOS PWA.
- **Rejected:** _Magic links_ — on iOS the link opens in Safari, whose storage is separate from the installed PWA, so the app stays logged out.
- **Known limit:** Supabase's built-in SMTP sends only a few emails/hour. Fine for 4 users; if it bites, plug in a free SMTP provider.

## 2026-12-19 — Permissions: single admin writes

- **Decision:** All signed-in users read everything; only the admin creates/edits/deletes. Enforced via RLS on `profiles.role`.
- **Why:** Avoids concurrent/duplicate entries; simplest model for 4 people.

## 2026-12-19 — Scope of v1

- Set-score logging, match history, multiple stats (W/L, set/game differential, partner chemistry, streaks, superlatives).
- **Deferred:** push notifications (work on Android and iOS 16.4+ installed PWAs, not needed yet), El Sorteo randomizer extras, offline entry.

## 2026-12-19 — Infrastructure as code: Terraform, state in Cloudflare R2

- **Decision:** All infra config lives in `infra/` as Terraform: Cloudflare (Pages project, custom domain, DNS, keep-alive Worker + cron), Supabase (project, auth settings), GitHub (labels, milestone, branch protection). State stored in a private Cloudflare R2 bucket via the S3 backend.
- **Why:** Reproducible, reviewable in PRs, reusable for future projects. R2 is free (10 GB) and keeps everything in the Cloudflare account — no extra account.
- **Out of Terraform on purpose:**
  - Database schema + RLS → Supabase migrations (`supabase/migrations/`), versioned with app code.
  - Google OAuth client → created manually in Google Cloud Console (not supported by the Google provider); client ID/secret passed to Terraform as variables.
  - Account creation, the R2 state bucket itself (bootstrap), inviting users → manual, one-off.
- **Secrets:** never committed. `infra/terraform.tfvars` (gitignored) or env vars; documented in `infra/terraform.tfvars.example`. State contains secrets → bucket stays private.
- **Rejected:** _HCP Terraform_ — extra account, free-tier terms subject to change. _Dashboard click-ops_ — not reproducible.
- **Run:** locally for now; GitHub Actions (plan on PR, apply on merge) possibly later.

## 2026-12-19 — GitHub tooling: `gh` CLI over GitHub MCP

- **Decision:** Use the `gh` CLI for issues/PRs. Pushing stays on SSH.
- **Why:** Claude Code's review/ship workflows use `gh`; one browser login, no PAT to manage; `gh auth token` can feed Terraform's GitHub provider.
- **Rejected:** _GitHub MCP server_ — needs PAT/OAuth config and adds many tools to context for no gain here.

## 2026-12-19 — Two Supabase projects: staging + production

- **Decision:** A second free Supabase project (`staging`) used by local dev and every Cloudflare Pages preview; `production` used only by `main`. Both managed by the same Terraform. Migrations hit production only after merge.
- **Why:** With one project, PR previews read/write real data and a migration pushed before merge stays in production even if the PR is abandoned. The free tier allows two projects.
- **Cost:** Keep-alive must ping both (each pauses after 7 idle days). Staging auth needs its own Google redirect URI.
- **Rejected:** _Supabase branching_ — paid. _Single project, accept risk_ — cheap but the first bad migration breaks the live app.

## 2026-12-19 — Auth v1: Google only; email OTP deferred to v2

- **Supersedes** the "Google + email OTP" entry above.
- **Context:** Supabase's built-in SMTP only delivers to the project's team members (and is heavily rate-limited), so OTP for friends would need a custom SMTP provider (e.g. Resend) plus DNS records.
- **Decision:** v1 ships Google login only. First task of the auth issue: verify Google login works inside the installed iOS PWA. If it doesn't, add email OTP + Resend (v2 issue).
- **Why:** Everyone has a Google account (works with non-Gmail addresses too). One fewer service until there's evidence it's needed.

## 2026-12-19 — Releases: semantic-release on every merge, GitHub Releases as changelog

- **Decision:** PR titles must follow conventional commits (CI check, required to merge). On every merge to `main`, semantic-release creates a version tag + GitHub Release with generated notes (`feat` → minor, `fix` → patch, breaking → major; `chore`/`docs` → no release). No committed `CHANGELOG.md`.
- **Why:** Every merge deploys, so one merge = one deploy = one version. Version numbers are easier to reference for rollback than SHAs. Squash merge makes the PR title the commit on `main`, so that's the single place to enforce types.
- **App shows the commit SHA** (not the version), because Cloudflare Pages builds before semantic-release tags. Each GitHub Release lists its commit. Revisit (deploy from GitHub Actions: release → build with version → deploy) if this gets annoying.
- **Rejected:** _release-please_ — versions are cut later than deploys, so live code would be unversioned. _Committed CHANGELOG.md_ — the release bot would need to bypass `main` protection. _git-flow (develop → main)_ — extra long-lived branch; PR previews + staging DB already cover pre-release testing.

## 2026-12-19 — Deploy from GitHub Actions (supersedes Pages git integration and "app shows SHA")

- **Context:** With Cloudflare's git integration, Pages deploys `main` immediately while production migrations were a separate step → new code could run against the old schema. Also the build ran before semantic-release tagged, so the app couldn't show its version.
- **Decision:** Cloudflare Pages project in direct-upload mode; one GitHub Actions pipeline deploys:
  - PR: apply migrations to staging → build → `wrangler pages deploy` preview → comment URL on the PR.
  - `main`: semantic-release → apply migrations to production → build with the version → deploy production.
    The app shows the version (e.g. `v1.4.0`).
- **Secrets:** Cloudflare API token + account id, Supabase access token, DB passwords / project refs per env, stored as GitHub Actions secrets (managed by Terraform).
- **Squash merge:** repo set to commit title = PR title, message = blank (so single-commit PRs and stray `BREAKING CHANGE:` in branch commits can't skew versions). Breaking changes use `!` in the PR title.
- **Rejected:** _Pages git integration + manual prod migration_ — ordering race. _Migration-first PRs by discipline_ — error-prone.

## 2026-12-20 — Pipeline details (refines "Deploy from GitHub Actions")

- **Release last:** `main` pipeline = compute next version (semantic-release dry run) → prod migrations → build → deploy → publish tag + GitHub Release. A failed migration/deploy leaves no Release, so every Release was live.
- **Build stamp `vX.Y.Z+<sha>`:** no-release merges (`chore`, `docs`, …) still deploy; the SHA distinguishes them.
- **Serialized:** production workflow uses a single concurrency group with `cancel-in-progress: false`; staging/preview runs use a group per PR.
- **Disposable staging:** each PR run resets staging and re-applies `main` + PR migrations + seed, avoiding migration-history conflicts between concurrent or abandoned PRs. Staging data is never valuable.

## 2026-12-20 — Semantic release set up ahead of the app (#19)

- Standalone `Release` workflow on push to `main` + `PR title` check; config in `.releaserc.json` (conventionalcommits preset; commit-analyzer, release-notes-generator, github).
- semantic-release 26 requires **Node ≥ 26.13** (npm 12); the workflow uses Node 26.
- Interim: once the deploy pipeline exists (#2) the release step moves into it and becomes "publish last".
- `npm audit` flags moderate/high advisories in semantic-release's transitive deps (bundled npm plugin: `tar`, `glob`). Accepted: they run only in our release job, on our own repo content; `audit fix --force` would downgrade semantic-release. Dependabot picks up upstream fixes.

## 2026-12-20 — Supply-chain hardening: pin everything by hash

- **Context:** Tags are mutable (e.g. the 2025 `tj-actions/changed-files` compromise retagged versions to malicious commits); npm worms spread through unpinned transitive deps and install scripts.
- **Decision:**
  - GitHub Actions pinned to **full commit SHA** with the version as a comment (`uses: owner/action@<sha> # vX.Y.Z`).
  - npm: exact versions (`--save-exact`), committed `package-lock.json` (integrity hashes), CI installs with **`npm ci --ignore-scripts`** and runs local binaries (no `npx` downloads).
  - `actions/checkout` with `persist-credentials: false`; workflows declare minimal `permissions`.
  - **Dependabot** (actions + npm), weekly, grouped, with a **7-day cooldown** so only releases that have been public a while are proposed.
- **Trade-off:** less readable than `@v6`, update PRs to review. Worth it for repos holding deploy secrets.

## 2026-12-20 — Local-first: no infrastructure until the app works

- **Decision:** Build v1 to run entirely locally. Data from JSON files in `data/` behind a repository interface; fake auth (always signed in as a configured user). Infra issues (#3, #4, #5, #7, #13, #23) move to a new `Deploy` milestone.
- **Why:** Owner has no Supabase/Cloudflare accounts yet and wants to see the app working first. The repository/auth interfaces make the later switch an adapter change, not a rewrite.
- **Local DB:** a local Supabase (CLI + Docker, no account needed) is the next step the owner will do; until then the app is read-only.
- **Consequence:** stats are computed in the app (pure TS) instead of SQL views. Fine for 4 players and keeps one implementation for both adapters.

## 2026-12-20 — Spec, design and engineering docs

- `docs/spec.md` (behaviour + rules, with ⚠️ assumptions chosen while the owner was away), `docs/design.md` (tokens/components/assets, mockup link), `docs/engineering.md` (structure and standards). Brand assets moved to `assets/brand/` with transparent variants of the logo and seal.
- Fonts will be self-hosted (no Google Fonts CDN) so the PWA works offline and makes no third-party requests.

## 2026-12-20 — Scaffold tooling (#2)

- **Stack:** Vite 8, React 19, TypeScript 6.0 (strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`), Vitest 5 + Testing Library, ESLint 9 (typescript-eslint strict type-checked, react-hooks, jsx-a11y), Prettier, CSS Modules over design tokens, `vite-plugin-pwa` (prompt-to-update, app shell only).
- **Why TS 6.0 and ESLint 9, not 7 / 10:** typescript-eslint supports TypeScript `<6.1`, and eslint-plugin-jsx-a11y supports ESLint `≤9`. Upgrade when those plugins catch up (Dependabot will propose it).
- **Version policy at install:** newest release that had been public ≥7 days (same spirit as the Dependabot cooldown).
- **Node 26** everywhere (`.nvmrc`, CI and release read it).
- **Fonts:** self-hosted Latin subset only (all Spanish characters are in U+0000–00FF); keeps the offline cache small.
- **PWA icons:** generated once with `npm run icons` from a tightly cropped `assets/brand/icon-source.png` and committed in `public/`. The plugin's build-time icon integration silently produced no files, so it isn't used.
- **ESLint guard:** `import.meta.env` may only be read in `src/config/`.

## 2026-12-20 — Data layer shape (#22)

- **Repositories + adapters:** `src/data/repositories.ts` is the contract; `local/` implements it from `data/*.json`. A `Record<DataSource, factory>` picks the adapter, so adding Supabase is one entry. Auth mirrors this (`src/auth/`, fake adapter now).
- **Validation at the boundary:** hand-written parsers (`src/data/parse.ts`) instead of a schema library: two entities don't justify a dependency. Revisit if the model grows.
- **Async state:** a small `useResource` hook instead of TanStack Query. Enough for read-only local data; reconsider when Supabase brings caching/refetch needs.
- **Clauses stored by id** (`golden-point`, …); labels live in copy.
- Features import only from `@/data` and `@/auth` (their `index.ts`), never from adapters.

  - _A — Vercel + Supabase:_ works fine, but adds a provider and DNS-only (grey-cloud) record juggling for no gain. Vercel Hobby is non-commercial only (fine here, but irrelevant now).
  - _C — all Cloudflare (Pages + Workers + D1 + Access):_ never pauses, but means hand-writing an API, and Cloudflare Access login is clunky inside an installed PWA (redirect to another domain, sessions max ~1 month).

- **Rejected:** _Magic links_ — on iOS the link opens in Safari, whose storage is separate from the installed PWA, so the app stays logged out.

- **Rejected:** _HCP Terraform_ — extra account, free-tier terms subject to change. _Dashboard click-ops_ — not reproducible.

- **Rejected:** _GitHub MCP server_ — needs PAT/OAuth config and adds many tools to context for no gain here.

- **Rejected:** _Supabase branching_ — paid. _Single project, accept risk_ — cheap but the first bad migration breaks the live app.

- **Rejected:** _release-please_ — versions are cut later than deploys, so live code would be unversioned. _Committed CHANGELOG.md_ — the release bot would need to bypass `main` protection. _git-flow (develop → main)_ — extra long-lived branch; PR previews + staging DB already cover pre-release testing.

  The app shows the version (e.g. `v1.4.0`).

- **Rejected:** _Pages git integration + manual prod migration_ — ordering race. _Migration-first PRs by discipline_ — error-prone.

## 2026-12-20 — Spec assumptions reviewed with the owner

Confirmed: admin = Miguel; no guests; tie-break at 6–6 to 7; standings order; one all-time table; stats computed in the app.

Changed:

- **Third-set format per match**, chosen in Levantar acta (full set or super tie-break), default from config. Why: when court time runs out they play a super tie-break.
- **Draws are saved** once accepted; re-rolls aren't. The result is recorded later and linked to the draw. A match without a draw is a manual add.
- **El Sorteo modes:** least played together (default), random, manual pairs. Extras (sides, server, clause) can be rolled or skipped.
- **Places** (name only) and **clauses** are admin-managed data, not config: JSON now, DB later, admin screen after that. Soft-deleted only, so history keeps its labels. Every match has a date-time and a required place.
- **Admin role is data** (`players.json` → `profiles.role` + RLS), not changeable from the app.
- Unfinished matches aren't recorded.

Rejected: saving every re-roll (inflates decree numbers, no use); clauses as a code constant (owner wants to manage them from the app).

## 2026-12-20 — Data model for places, clauses and draws (#30)

- **Match time is local wall-clock** (`2026-12-17T19:30`), no time zone. Why: one club, one city; storing UTC would need a configured zone to display correctly and could shift a late match to the next day. Revisit if the club ever plays across zones.
- **«Sin cláusula» is not a clause**: a match or decree without one has `clauseId: null`. Why: a "none" entry in the list needed a magic id to hide it. El Sorteo offers "no clause" as an extra outcome (#12).
- **Places and clauses share one shape** (`id`, `name`, `active`) and one parser. Inactive entries still resolve, so history keeps its labels.
- **A match settling a draw must have the draw's pairs** (either order), and a draw settles at most one match. Checked at the data boundary.
- **The parser is split per entity** (`src/data/parse/`) with shared primitives, instead of one growing file.

## 2026-12-20 — El Sorteo implementation (#12)

- **Randomness is a parameter** (`Random = () => number`) of every draw function; the page uses `Math.random` read at call time, so tests stub it.
- **«Menos repetidas» weighs the three possible splits** of the four players by 1 / (times played + 1), then randomises which pair is A and the order inside each pair (that order decides «derecha» when extras are on).
- **«A dedo» is admin-only** (`DRAW.adminOnlyModes`): the admin marks the two players of Pareja A; re-rolls keep those pairs and only re-roll the extras.
- **Changing a setting re-rolls immediately**; nothing is saved until «Aceptar sorteo», which stays disabled until the local database step.
- **The decree number shown is the next one** (highest saved + 1); it doesn't change on re-roll because re-rolls aren't saved.
- Not in this PR: the «Sorteo pendiente» card (Inicio, #36) and «Levantar acta con este sorteo» (needs a saved draw and #9).

## 2026-12-20 — Levantar acta form (#9)

- **The form is a pure reducer** (`features/match-entry/draft.ts`): teams, sets, format, verdict and "what's missing" are tested without rendering.
- **Teams:** from a pending draw (`?sorteo=<id>`, also linked from Inicio; pairs locked, clause prefilled) or picked by hand like «A dedo».
- **Score entry:** two sets by default, third on demand; steppers clamp to 0–7 games (or 0–30 points for a super tie-break decider). Tie-break points appear only on a 7–6 set and stay optional. Changing the format resets the decider, because its numbers change meaning.
- **Untouched sets (0–0) read as «Falta decidir»**, not as an invalid set, so the form doesn't open with an error.
- **Save stays disabled** until writes exist; it explains what's missing (or that saving comes later). Saving, the sealed confirmation, edit and delete are #39.
- Query parameter names live in `src/config/routes.ts` (`QUERY`).

## 2026-12-20 — Hand-picked pairs use four explicit slots

Owner feedback on «A dedo»: sides couldn't be chosen, a mis-tap moved players to odd places ("keep the newest two"), and Pareja B couldn't be picked (it was "the rest").

- **Lineup = four slots** (Pareja A derecha/revés, Pareja B derecha/revés), one select each (`domain/lineup.ts`, `features/lineup/LineupPicker`). Choosing someone already placed **swaps** the two, so fixing a mistake is just choosing again.
- **«A dedo» keeps the admin's sides**; with extras on, only the server and the clause are rolled.
- **Levantar acta uses the same picker** with numbered slots (matches don't store sides). From a decree it is prefilled (right-side player first) and locked.
- Rejected: tap-a-player-then-a-slot (two taps per player and harder to undo); drag and drop (poor one-handed).

## 2026-12-20 — Loading state (#41)

- **One `ui/Loading`** replaces each screen's plain loading line (and the session check, full screen).
- **A sand-coloured ball bouncing on a court line**, drawn in inline SVG with CSS keyframes: no image, no animation library, themable through tokens.
- **Fades in after 200 ms** so fast (local) loads don't flash. **Reduced motion:** the ball rests on the line, nothing moves.
- Rejected: skeleton screens (more work per screen, little gain while data is local and fast); a spinning emblem (heavy for a loading cue).

## 2026-12-20 — Database schema and local Supabase (#6)

- **Local first:** the Supabase CLI runs the full stack in Docker (Postgres, auth, REST API, Studio). Not plain Postgres: access rules use `auth.uid()` and the app talks to the REST API, so only the real stack behaves like production. Unused services (storage, realtime, edge functions, analytics, mail) are off. Sign-ups are off (invite-only).
- **CLI pinned to v3.6.0**, installed from the GitHub release (checksum-verified) into `~/.local/bin`: v3.7.0 was under the 7-day cooldown. Not an npm dependency: its npm package downloads the binary in a postinstall script, which our `--ignore-scripts` installs skip.
- **Tables mirror `src/domain/types.ts`:** `players` (role lives here, not in a separate `profiles` table: one row per member already links to the login), `places`, `clauses`, `draws`, `matches`, `match_sets`. Pairs are four columns, not arrays, so foreign keys and "four different players" checks work. Extras are nullable columns checked "all or none".
- **Text ids** with generated defaults, so the hand-written seed ids (`p-miguel`, `m-0001`) carry over.
- **The database enforces what it cheaply can:** ranges, four distinct players, a draw settles one match and only with its own pairs (trigger). Full scoring validity (6–4, 7–6 with tie-break, super tie-break) stays in the tested domain code and is checked before every write; duplicating it in SQL would mean two sources of truth.
- **Access:** every signed-in member reads, only `players.role = 'admin'` writes (`is_admin()`, security definer). Grants are explicit in the migration; the cloud projects have "expose new tables automatically" **off** and "RLS on new tables" **on**.
- **Seed generated from `data/*.json`** (`npm run db:seed`), with one local email/password login per player. Google sign-in arrives with the Deploy milestone.
- **Database tests with pgTAP** (`supabase test db`, built into the CLI: no new dependency). Not in CI yet: that needs Docker + the CLI in the pipeline (Deploy milestone).

## 2026-12-20 — The app on Supabase: reads and sign-in (#39, part 1)

- **`@supabase/supabase-js` 2.120.0** (official client; 2.120.1 was under the 7-day cooldown). In its own build chunk, so it's cached across app releases.
- **Data source is a setting** (`VITE_DATA_SOURCE`): `local` (JSON + fake login, the default, used by tests) or `supabase`. Screens don't know which.
- **One shared client** (`src/supabase/client.ts`) for data and auth, so both see the same session.
- **Rows go through the same parsers as the JSON** (`src/supabase/rows.ts` only renames and regroups), so validation lives in one place. Both adapters share `parseClub` and `clubRepositories`.
- **Always live:** nothing is cached between screens; calls made at the same moment (one screen's hooks) share one round of queries.
- **Role from the `players` row** of the signed-in user; the database enforces it anyway (RLS).
- **Local logins as buttons** («Entrar como Miguel…») only when `VITE_DEV_LOGIN_PASSWORD` is set: never in the cloud, where the login screen only offers Google.
- Rejected: one query per repository call (several identical round trips per screen); caching between screens (stale data on a shared phone).

## 2026-12-20 — Saving actas and draws (#39, part 2)

- **One database function per save** (`record_match`, `accept_draw`): an acta and its sets land together or not at all, and the next number is taken under a lock, so two saves can't share a number. They run as the caller (`security invoker`), so RLS still decides (admin only), and the database fills in `created_by` from the login, not the client.
- **Validated before sending**, with the same parsers as reading (`parseNewMatch` / `parseNewDraw`: finished valid score, known references, the draw's own pairs, one acta per draw). The database repeats the structural checks.
- **JSON mode saves in memory** for the session, so screens and tests exercise the real save flow without a database.
- **Confirmation** is a shared `SealedNotice`: the seal, «Acta nº N levantada» / «Decreto nº N aceptado», and where to go next («Ver el acta», «Levantar acta con este sorteo», Inicio).
- **Retries are safe:** each draft or decree carries a random key (`newSaveKey`, built from `getRandomValues` because `randomUUID` needs HTTPS and the phone opens the app over plain http on the LAN). The key becomes the record's id; a second save with it returns the record already saved. A re-rolled decree is a new key.
- **Every acta has 2 or 3 sets**, checked by a deferred constraint trigger at commit, so even a direct insert can't leave an acta the app can't read.
- Rejected: two client calls (match, then sets: a failure in between leaves a match without sets); numbering in the client (two phones saving at once would collide).

## 2026-12-20 — «Menos repetidas» is strict

- **Was:** a weighted roll (1 / (times played + 1)), so the least-played pairing only came up some of the time (about 40% with the seed data). **Now:** it always picks the least-played pairing; the roll only breaks ties. Owner feedback: "least repeated is least repeated".
- Accepted draws without an acta yet count too, or the next decree would repeat the one already on its way.
- Re-rolling in this mode can still change who is A or B, the order inside each pair, sides, serve and clause; the pairing itself changes only among ties. «Al azar» is the mode for any pairing.

## 2026-12-21 — Correcting and annulling (#39, part 3)

- **Correct:** `update_match(id, match)` replaces details and sets in one transaction; number, author and creation time stay. The existing triggers still apply (2–3 sets, a draw's pairs). The form is the acta form prefilled (`draftFromMatch`, the inverse of `toNewMatch`, round-trip tested).
- **Annul:** a plain delete under the admin's existing policy; sets cascade. A draw with an acta can't be deleted (the foreign key refuses it), so only pending decrees are annulled. Row-level security makes a refused delete match zero rows instead of failing, so the adapter checks: zero rows and still there → "not allowed"; already gone → fine (a retry).
- **Two taps, no browser dialog:** `ConfirmButton` turns into a question with «Sí, anular» / «Cancelar». `window.confirm` is unreliable in an installed iOS app, and a modal is more than this needs.
- **No list reload after a write:** the screen drops what it annulled; every screen loads fresh when opened. Rejected: a global data cache with invalidation (more machinery than four users need).
- Not kept: who corrected an acta and when (no audit trail). Easy to add (`updated_by`, `updated_at`) if it's ever missed.
- DB tests now count from the data present instead of assuming the seed, so they pass on a database the owner has used.
