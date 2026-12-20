# Product spec

What the app does and the rules it follows. Look and feel: [`design.md`](design.md). Voice: [`brief.md`](../brief.md).

> **Assumptions** are marked ⚠️: sensible defaults not yet confirmed by the owner. The first batch was reviewed with the owner on 2026-12-20 (see `decisions.md`). Each one is a config value where possible (see `engineering.md`), so changing it is a one-line edit.

## 1. Users and roles

- Exactly **4 members** (`players`), each linked to one login.
- One **admin** ("Presidente") who can create, edit and delete matches, draws, places and clauses. Everyone else reads. Admin = Miguel.
- The role is **data, not an app setting**: `role` in `data/players.json` now, `players.role` in the database (enforced by RLS). There is no "make admin" button.
- **No guest players** in v1. The model uses player ids, so guests can be added later without reshaping data.
- Current mock data: Miguel, Ñete, Álvaro, Maxi.

## 2. Data

| Entity | Fields                                                                                                                                                                                                                                                                |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Player | `id`, `name`, `userId` (nullable), `role`                                                                                                                                                                                                                             |
| Place  | `id`, `name`, `active`                                                                                                                                                                                                                                                |
| Clause | `id`, `name`, `active`                                                                                                                                                                                                                                                |
| Draw   | `id`, `number` (decreto nº, sequential), `mode` (`leastPlayed` \| `random` \| `manual`), `teamA`, `teamB`, `extras` (nullable: sides per player, `server`, `clauseId`), `createdBy`, `createdAt`                                                                      |
| Match  | `id`, `number` (acta nº, sequential), `playedAt` (ISO date-time), `placeId`, `format` (`full` \| `superTiebreak`), `drawId` (nullable), `teamA` [2 player ids], `teamB` [2 player ids], `sets` [], `clauseId` (nullable), `note` (nullable), `createdBy`, `createdAt` |
| Set    | `gamesA`, `gamesB`, `tiebreak` (nullable `{ pointsA, pointsB }`)                                                                                                                                                                                                      |

- Winner is **derived** from sets, never stored separately.
- `playedAt` is local wall-clock time (`YYYY-MM-DDTHH:mm`, no time zone): everyone plays in one place, so nothing shifts across zones.
- A draw is **pending** while no match points to it (derived, not stored). A match without a draw is a manual add.
- **Places and clauses are data**, managed by the admin: JSON files now, database tables later, an admin screen in the app after that. They are never deleted, only made inactive, so old matches keep showing them.
- **Data sources:** a repository layer with two adapters. JSON files in `data/` (default and tests; saves stay in memory for the session) and Supabase (the local Docker database now, the cloud later). Screens don't know which one is active.

## 3. Scoring rules

All values below live in the rules config.

- Best of 3 sets. A match is won by the first team to win 2 sets.
- A regular set is won at **6** games with a 2-game margin (6–0 … 6–4), or **7–5**, or **7–6** via tie-break.
- **Tie-break at 6–6**, to 7 points with a 2-point margin. Tie-break points are optional to record.
- **The third-set format is chosen per match** in Levantar acta: a full set, or a super tie-break (e.g. when court time runs out). The default comes from config. A super tie-break is stored as a set `1–0` with `tiebreak` points (to 10, margin 2). Scores are validated against that match's format.
- **No unfinished matches** (retirements, rain, time). Only complete, valid results can be saved; an unfinished game simply isn't recorded (or its pending draw is deleted).
- Invalid scores (e.g. 6–5, 8–6) are rejected with a clear message.
- The **clause** (golden point, etc.), if any, is recorded on the match for stats; it does not change scoring validation.

## 4. Screens

### Entrar (login)

- Emblem, club name, «Club privado · Solo socios», «Entrar con Google», «EST. 2026 (POR FIN)».
- Local phase: fake login, always succeeds as the configured user.
- Uninvited accounts (cloud phase): polite denial, no data visible.

### Inicio

- Date eyebrow + greeting + one-line summary (match count).
- Primary: «Sortear parejas y saque» → El Sorteo. Secondary: «Levantar acta» (admin only; hidden or disabled for others).
- «Última acta» card: latest match with set scores and note.
- «La tabla» mini standings (top 4) → Clasificación.
- Rotating footer wink.

### El Sorteo (the draw)

- Produces a **decree**: Pareja A and B, plus optional **extras**: each player's side (right/backhand), who serves first, which pair picks side, and a special clause.
- **Three modes** for the pairs:
  - **Menos repetidas** (default): **always** the least-played pairing, counting accepted draws still waiting for their acta; the draw only decides between pairings tied for fewest. Sides, serve and clause are still rolled.
  - **Al azar**: every pairing equally likely.
  - **A dedo** (manual): the admin chooses the pairs.
- **Extras on or off:** the extras can be rolled or skipped entirely. The switch is available in every mode.
- Server: random among the 4. The pair that does **not** serve picks the side.
- Clause: random, equal odds, among the **active clauses** (data) plus «Sin cláusula» (no clause, stored as `null`). Seed list: «Punto de oro», «El que pierde paga», «Empieza 1–0 la B».
- Shows how many times this pairing has been played.
- «Volver a sortear» re-rolls. Re-rolls are **not saved**.
- «Aceptar sorteo» (admin) **saves the draw** with the next decree number. Its result can be recorded later: «Levantar acta con este sorteo» opens Levantar acta prefilled, now or from the pending draw.
- A pending draw shows on Inicio («Sorteo pendiente») until its acta is recorded; the admin can annul it («Anular sorteo», two taps). A draw with an acta can't be annulled (annul the acta first).
- After accepting: the seal and «Decreto nº N aceptado», with «Levantar acta con este sorteo».
- Randomness is injectable so tests are deterministic.

### Levantar acta (record a match, admin)

- From a pending draw (teams and clause prefilled) or **manual** (teams chosen).
- Date and time (default now), **place** (required, from the active places list), third-set format (default from config), sets with steppers, optional third set, optional clause and note.
- Live verdict: «Falta decidir», «Algún set no cuadra», «1–1: toca tercer set», «Ganan X & Y 2–0».
- Save only when valid → confirmation with the seal: «Acta nº N levantada».
- **Corregir acta** (admin, «Corregir» on each card in Actas): the same form, prefilled; number and author stay; a draw's pairs stay locked. → «Acta nº N corregida».
- **Anular acta** (admin, on each card): two taps (button, then «Sí, anular»); its sets go with it, and a draw it settled is pending again.
- Saving is validated with the same rules as reading; the database assigns the number and records who saved it.

### Actas (history)

- Newest first. Card per match: acta nº, date, place, both teams with set scores, winner marked, set winners bold, clause pill, note.
- Filter chips: Todos + each player; summary line «N actas de X · W ganadas, L perdidas».
- Empty state: «Aún no hay actas. Nadie ha subido los dos hoy.»

### Clasificación (standings)

- Table per player: position, name, win %, W–L, sets W–L, games difference, current streak (G n / P n).
- **Order:** win % ↓, then wins ↓, then games difference ↓, then sets difference ↓, then name. Configurable.
- **Parejas:** every duo (6) with W–L and win-rate bar, sorted by win % then matches.
- **Distinciones del club** (awards), each computed from data, hidden when there isn't enough data:
  - «Química de club»: best duo by win % (min. 2 matches together).
  - «Pareja maldita»: worst duo by win % (min. 1).
  - «Rey del tercer set»: most third sets won (min. 1).
  - «Cañas pendientes»: longest current losing streak (min. 2).
- **One all-time table.** Matches carry dates and places, so a season filter («Temporada 2026») and per-place stats («Rey de <lugar>») can be added later.

## 5. Stats definitions

- **Streak:** consecutive results from the most recent match backwards; `G` = won, `P` = lost.
- **Games difference:** games won − games lost across all sets (tie-break points don't count as games).
- **Win %:** wins / matches, rounded to whole percent for display.
- All stats are computed in the app from the match list (pure, tested functions). The database stores raw data only; SQL views may come later if needed.

## 6. Out of scope for v1

Push notifications, offline score entry, guests, seasons, per-place stats, admin screens for places and clauses, email OTP, El Sorteo extras beyond the clause list (see issues labelled `later`).
