/**
 * Game rules and tunables (docs/spec.md §3–5). Change behaviour here, not in components.
 * Labels for these ids live in src/copy/es.ts.
 */

/** Special clauses El Sorteo can decree; stored on the match by id. */
export const CLAUSE_IDS = ['golden-point', 'loser-pays', 'none', 'b-starts-1-0'] as const;
export type ClauseId = (typeof CLAUSE_IDS)[number];

export function isClauseId(value: unknown): value is ClauseId {
  return CLAUSE_IDS.some((id) => id === value);
}

/** Scoring (docs/spec.md §3). */
export const SCORING = {
  setsToWin: 2,
  /** Games needed to win a regular set (with a 2-game margin, else 7–5 / 7–6). */
  gamesPerSet: 6,
  /** Points to win a tie-break at 6–6 (margin 2). */
  tiebreakPoints: 7,
  /** Format of a deciding third set: a full set, or a super tie-break stored as 1–0. */
  thirdSet: 'full' as 'full' | 'superTiebreak',
  /** Points to win a super tie-break (margin 2). */
  superTiebreakPoints: 10,
} as const;

export type ScoringRules = typeof SCORING;

/**
 * Standings order (docs/spec.md §4 Clasificación): compared in this order, all descending
 * except `name`. Reorder to change how ties are broken.
 */
export const STANDINGS_ORDER = ['winRate', 'wins', 'gamesDiff', 'setsDiff', 'name'] as const;
export type StandingsKey = (typeof STANDINGS_ORDER)[number];

/** Minimums before an award is shown (docs/spec.md §4 Distinciones del club). */
export const AWARD_THRESHOLDS = {
  /** «Química de club»: best duo needs at least this many matches together. */
  bestDuoMinPlayed: 2,
  /** «Pareja maldita»: worst duo needs at least this many matches together. */
  worstDuoMinPlayed: 1,
  /** «Rey del tercer set»: at least this many deciding sets won. */
  deciderKingMinWon: 1,
  /** «Cañas pendientes»: current losing streak of at least this length. */
  losingStreakMin: 2,
} as const;
