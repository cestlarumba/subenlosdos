# Way of working

How changes go from idea to production. Applies to humans and Claude alike.

## The loop

1. **Issue first.** Every piece of work starts as a GitHub issue: what and why, acceptance criteria as a checklist. No issue, no branch.
2. **Branch per issue** from up-to-date `main`: `feat/<n>-short-name`, `fix/<n>-…`, `chore/<n>-…`, `docs/<n>-…` (`<n>` = issue number).
3. **Small commits**, conventional messages (`feat: …`, `fix: …`, `chore: …`, `docs: …`). The **PR title** must be conventional too: it becomes the squashed commit on `main` and drives the version (`feat` → minor, `fix` → patch, `!`/`BREAKING CHANGE` → major, others → no release). CI enforces it.
4. **Before opening a PR:** format, lint, typecheck and tests pass locally (CI re-checks and blocks the merge if not). UI changes checked on a phone-sized viewport.
5. **Pull request** into `main`, body says `Closes #<n>`. The pipeline migrates the staging DB and deploys a **preview URL** (posted on the PR) — test it on your phone. Breaking changes are marked in the title (`feat!: …`), since the squash body is blank.
6. **Review:** `/code-review` on the PR; fix what's real.
7. **Merge** (squash; the commit is the PR title, body blank) → the GitHub Actions pipeline runs, one at a time (production runs are queued, never parallel): compute next version → production migrations → build stamped `vX.Y.Z+<sha>` → deploy to `subenlosdos.com` → **only then** publish the tag + GitHub Release (the changelog). `chore`/`docs` merges deploy but publish no release; the `+<sha>` tells those builds apart. Branch deleted.

`main` is always deployable. Nobody commits to it directly.

## Rollback

1. Find the last good version in GitHub Releases (e.g. `v1.3.0`; every Release was actually deployed) and note its commit. The app footer shows what's live (`vX.Y.Z+<sha>`).
2. Cloudflare dashboard → Pages → project → Deployments → that commit's deployment → **Rollback**. Instant.
3. Fix forward with a normal PR (`fix: …`); merging it deploys and releases a new version.

- App rollback does **not** roll back the database. That's why migrations must be additive: older app code keeps working with a newer schema.

## Issues

- **Labels:** `feature`, `infra`, `bug`, `chore`, `later` (parked ideas).
- **Milestone:** `v1` = what we need to start logging real matches. Everything else is `later`.
- Keep issues small enough for one PR. Split if acceptance criteria get long.

## Database changes

- Only via migration files in `supabase/migrations/`, in the same PR as the code that needs them.
- Every new table gets RLS policies in the same migration (read: signed-in; write: admin).
- Regenerate TypeScript types after each migration.
- Two Supabase projects: **staging** (local dev + every PR preview) and **production** (`main` only).
- **Staging is disposable.** On every PR push the pipeline resets staging, applies `main`'s migrations + the PR's new ones, and loads `supabase/seed.sql`. So concurrent or abandoned PRs never leave staging in a state another PR can't apply to. Never keep anything valuable in staging.
- **Production** migrations run on merge, **before** the new code is deployed. Never push an unmerged migration to production; never push migrations by hand.
- Migrations are additive (add columns/tables first, remove old ones in a later PR): new code never runs on an old schema (pipeline order), and old code keeps working on a new schema (rollback).

## Decisions

Any non-obvious choice (new dependency, new service, schema shape, trade-off) gets an entry in `docs/decisions.md` in the same PR.

## Working with Claude

- Claude follows this loop. It may create branches, commit and run checks freely; it asks before pushing, opening PRs, creating issues, applying migrations or deploying.
- **Shared vs personal config:**
  - Committed (project rules, apply to everyone): `CLAUDE.md`, `.claude/settings.json` (format/lint hook, always-ask for push / deploy / prod DB), `.claude/hooks/`, `.claude/skills/`.
  - Personal (never committed): `.claude/settings.local.json` (e.g. your permission allowlist), `CLAUDE.local.md`, anything in `~/.claude/`. Local files override the shared ones.
  - Claude config is a convenience, not enforcement. Code standards are enforced by CI on every PR (format check, lint, typecheck, tests, build), required to merge.
- Repeated procedures become skills (`.claude/skills/`) only after they've been done twice by hand.
- Context lives in files, not chat: `CLAUDE.md` (rules), `brief.md` (design/voice), `docs/decisions.md` (why), this file (how).
