/**
 * Game rules and tunables (docs/spec.md §3–5). Change behaviour here, not in components.
 * Labels for these ids live in src/copy/es.ts.
 */

/**
 * Third-set formats, chosen per match (docs/spec.md §3). A super tie-break is stored as a
 * 1–0 set with tie-break points.
 */
export const MATCH_FORMATS = ['full', 'superTiebreak'] as const;
export type MatchFormat = (typeof MATCH_FORMATS)[number];

/** How El Sorteo forms the pairs (docs/spec.md §4 El Sorteo). */
export const DRAW_MODES = ['leastPlayed', 'random', 'manual'] as const;
export type DrawMode = (typeof DRAW_MODES)[number];

export const DRAW = {
  defaultMode: 'leastPlayed' as DrawMode,
  /** Extras (sides, server, clause) rolled by default; the user can switch them off. */
  extrasByDefault: true as boolean,
  /** «Sin cláusula» competes with the active clauses at equal odds. */
  noClauseOption: true as boolean,
  /** Modes only the admin may use. */
  adminOnlyModes: ['manual'] as readonly DrawMode[],
} as const;

/** Players in a match (two pairs). */
export const PLAYERS_PER_MATCH = 4;

/** Scoring (docs/spec.md §3). */
export const SCORING = {
  setsToWin: 2,
  /** Games needed to win a regular set (with a 2-game margin, else 7–5 / 7–6). */
  gamesPerSet: 6,
  /** Points to win a tie-break at 6–6 (margin 2). */
  tiebreakPoints: 7,
  /** Format preselected in Levantar acta; each match stores its own. */
  defaultFormat: 'full' as MatchFormat,
  /** Points to win a super tie-break (margin 2). */
  superTiebreakPoints: 10,
} as const;

export type ScoringRules = typeof SCORING;

/** Levantar acta's score entry (docs/spec.md §4). */
export const SCORE_ENTRY = {
  /** Sets shown when the form opens; the third is added on demand. */
  initialSets: 2,
  /** Highest value a games stepper reaches (7 for a 7–5 / 7–6 set). */
  maxGames: SCORING.gamesPerSet + 1,
  /** Highest value a tie-break points stepper reaches. */
  maxPoints: 30,
} as const;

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
