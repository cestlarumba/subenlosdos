# Product spec

What the app does and the rules it follows. Look and feel: [`design.md`](design.md). Voice: [`brief.md`](../brief.md).

> **Assumptions** are marked ⚠️. They were chosen as sensible defaults on 2026-12-20 while the owner was away. Each one is a config value where possible (see `engineering.md`), so changing it is a one-line edit. Confirm or override them.

## 1. Users and roles

- Exactly **4 members** (`players`), each linked to one login.
- One **admin** ("Presidente") who can create, edit and delete matches. Everyone else reads. ⚠️ Admin = Miguel.
- ⚠️ **No guest players** in v1. The model uses player ids, so guests can be added later without reshaping data.
- Current mock data: Miguel, Ñete, Álvaro, Maxi.

## 2. Data

| Entity | Fields                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Player | `id`, `name`, `userId` (nullable)                                                                                                                                                        |
| Match  | `id`, `number` (acta nº, sequential), `playedAt` (ISO date), `teamA` [2 player ids], `teamB` [2 player ids], `sets` [], `clause` (nullable), `note` (nullable), `createdBy`, `createdAt` |
| Set    | `gamesA`, `gamesB`, `tiebreak` (nullable `{ pointsA, pointsB }`)                                                                                                                         |

- Winner is **derived** from sets, never stored separately.
- **Local phase (now):** data is read from JSON files in `data/` through a repository layer; the app cannot write yet. The local-database step (owner, later) adds writes. Supabase replaces the adapter later; screens don't change.

## 3. Scoring rules

All values below live in the rules config.

- Best of 3 sets. A match is won by the first team to win 2 sets.
- A regular set is won at **6** games with a 2-game margin (6–0 … 6–4), or **7–5**, or **7–6** via tie-break.
- ⚠️ **Tie-break at 6–6**, to 7 points with a 2-point margin. Tie-break points are optional to record.
- ⚠️ **Third set is a full set** (as in the mockups). Config option: `thirdSet: 'full' | 'superTiebreak'`; a super tie-break is stored as a set `1–0` with `tiebreak` points (to 10, margin 2).
- ⚠️ **No unfinished matches** (retirements, rain, time) in v1. Only complete, valid results can be saved.
- Invalid scores (e.g. 6–5, 8–6) are rejected with a clear message.
- The **clause** (golden point, etc.) is recorded on the match for stats; it does not change scoring validation.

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

- Produces a **decree**: Pareja A and B (each with right/backhand side), who serves first, which pair picks side, and a special clause.
- ⚠️ **Pairing is weighted towards the least-played pairing**: weight = 1 / (times played + 1). Config switch: `weighted | uniform`.
- Server: random among the 4. The pair that does **not** serve picks the side.
- ⚠️ Clauses (config list, equal odds): «Punto de oro», «El que pierde paga», «Sin cláusula», «Empieza 1–0 la B».
- Shows how many times this pairing has been played.
- «Volver a sortear» re-rolls (decree number +1). «Levantar acta con este sorteo» opens Levantar acta prefilled.
- ⚠️ The draw itself is **not saved**; only the resulting match is.
- Randomness is injectable so tests are deterministic.

### Levantar acta (record a match, admin)

- Teams (prefilled from the draw or chosen), date (default today), sets with steppers, optional third set, optional clause and note.
- Live verdict: «Falta decidir», «Algún set no cuadra», «1–1: toca tercer set», «Ganan X & Y 2–0».
- Save only when valid → confirmation with the seal: «Acta nº N levantada».
- Edit and delete existing matches (admin).
- Local phase: form works and validates, **save is disabled** until the local DB step.

### Actas (history)

- Newest first. Card per match: acta nº, date, both teams with set scores, winner marked, set winners bold, clause pill, note.
- Filter chips: Todos + each player; summary line «N actas de X · W ganadas, L perdidas».
- Empty state: «Aún no hay actas. Nadie ha subido los dos hoy.»

### Clasificación (standings)

- Table per player: position, name, win %, W–L, sets W–L, games difference, current streak (G n / P n).
- ⚠️ **Order:** win % ↓, then wins ↓, then games difference ↓, then sets difference ↓, then name. Configurable.
- **Parejas:** every duo (6) with W–L and win-rate bar, sorted by win % then matches.
- **Distinciones del club** (awards), each computed from data, hidden when there isn't enough data:
  - «Química de club»: best duo by win % (min. 2 matches together).
  - «Pareja maldita»: worst duo by win % (min. 1).
  - «Rey del tercer set»: most third sets won (min. 1).
  - «Cañas pendientes»: longest current losing streak (min. 2).
- ⚠️ **One all-time table.** Matches carry dates, so a season filter («Temporada 2026») can be added later.

## 5. Stats definitions

- **Streak:** consecutive results from the most recent match backwards; `G` = won, `P` = lost.
- **Games difference:** games won − games lost across all sets (tie-break points don't count as games).
- **Win %:** wins / matches, rounded to whole percent for display.
- All stats are computed in the app from the match list (pure, tested functions). ⚠️ This replaces the earlier plan of SQL views; fine at this scale.

## 6. Out of scope for v1

Push notifications, offline score entry, guests, seasons, email OTP, El Sorteo extras beyond the clause list (see issues labelled `later`).
