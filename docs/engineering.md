# Engineering standards

How code in this repo is written. Applies to every contributor, human or agent. The goal: code that is easy to read, review, change and extend — without ceremony.

## Principles

1. **Separate responsibilities, not files for their own sake.** A file has one clear job. Split a file when it does two things or becomes hard to scan (rough signal: a component over ~150 lines, a module over ~250). Don't create one-line files unless they are genuinely a shared unit.
2. **Configuration over code.** Anything someone might want to tune — rules, limits, labels, colours, feature switches — lives in config, copy or tokens, not inline. No magic numbers or strings in components or logic.
3. **Reuse when it pays.** Build small, composable UI pieces. Extract shared code once it's needed in a second place; don't pre-build abstractions for imagined futures.
4. **Logic is pure and tested; UI is thin.** Rules, stats and the draw are plain functions with unit tests. Components render data and call hooks; they don't compute standings.
5. **Depend on interfaces at the boundaries.** Data and auth sit behind interfaces so the local adapter can be swapped for Supabase without touching screens.
6. **Boring and explicit beats clever.** Clear names, early returns, small functions, no hidden side effects.

## Project structure

```
data/                    Local seed data (JSON), shaped like the future DB
assets/brand/            Logo and seal sources
src/
  app/                   App root, routes, providers, layout (tab bar shell)
  config/                app.ts (club, admin, data source), rules.ts (scoring, draw, awards, ordering)
  copy/                  es.ts — every user-facing string
  styles/                tokens.css (design tokens), global.css (reset, fonts, base)
  domain/                Types + pure logic: scoring, stats, draw, formatting. *.test.ts next to each
  data/                  Repository interfaces + adapters (local/, later supabase/) + React hooks
  auth/                  Session interface + adapters (fake/, later supabase/)
  ui/                    Reusable presentational components (Button, Card, Chip, Pill, Stepper, ScoreRow…)
  features/<feature>/    Screen + feature-specific components and hooks (home, draw, match-entry, matches, standings, login)
```

Rules of thumb:

- `domain/` imports nothing from React, `data/`, `ui/` or `features/`.
- `ui/` components receive data via props; no data fetching, no copy hard-coded (labels come in as props or from `copy/`).
- `features/` may use everything above. A component used by two features moves to `ui/`.
- Import via the `@/` alias, never long `../../../` chains.

## Config, copy and tokens

| Kind          | Where                       | Example                                                                                     |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------- |
| App settings  | `src/config/app.ts`         | club name, data source, fake-auth user                                                      |
| Rules         | `src/config/rules.ts`       | games per set, third-set format, draw weighting, clauses, award thresholds, standings order |
| Copy          | `src/copy/es.ts`            | every Spanish string, incl. templates like `(n) => \`${n} actas\``                          |
| Design tokens | `src/styles/tokens.css`     | `--color-ink`, spacing, radii, font sizes (values from `design.md`)                         |
| Environment   | `.env*` → `import.meta.env` | read only in `config/`, never elsewhere                                                     |

Config objects are typed and `as const`. Nothing outside `config/` reads `import.meta.env`.

## TypeScript

- `strict` plus `noUncheckedIndexedAccess`. No `any`; use `unknown` and narrow.
- Domain types in `domain/types.ts`. IDs are branded or at least distinct named types.
- Validate data at the boundary (seed JSON / API responses) before it enters the domain.

## React

- Function components, named exports, one main component per file; tiny private subcomponents may share the file.
- Combine class names with `cx()` (`src/ui/cx.ts`); CSS Module lookups are `string | undefined` under strict index access.
- CSS Modules (`Component.module.css`) using tokens only — no raw hex values or px font sizes outside `tokens.css`.
- Semantic HTML first: real `<button>`, `<a>`, `<table>`, `<label>`. Touch targets ≥ 44 px. Visible focus.
- State lives as low as possible; server/data state through the data hooks.

## Testing

- Vitest. Every domain function has unit tests, including edge cases (invalid sets, ties in standings, empty data).
- Randomness and "now" are injected, so tests are deterministic.
- Component tests (Testing Library) for components with behaviour (stepper, filters), not for static markup.

## Quality gates

`npm run format:check`, `lint`, `typecheck`, `test`, `build` must pass locally and in CI before merging. Lint warnings are treated as errors in CI.

## Dependencies

Add one only when it clearly beats writing the code ourselves; say why in the PR (and in `decisions.md` if it shapes the architecture). Exact versions, lockfile committed (see supply-chain rules in `CLAUDE.md`).
