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
