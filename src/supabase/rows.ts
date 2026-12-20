/**
 * Database rows → the raw shape the boundary parsers read (the same shape as data/*.json).
 * Validation stays in one place (src/data/parse): these functions only rename and regroup.
 */
import type { Database } from './database.types';

type Tables = Database['public']['Tables'];
export type Row<T extends keyof Tables> = Tables[T]['Row'];

export const playerRaw = (r: Row<'players'>) => ({
  id: r.id,
  name: r.name,
  userId: r.user_id,
  role: r.role,
});

export const catalogRaw = (r: Row<'places'> | Row<'clauses'>) => ({
  id: r.id,
  name: r.name,
  active: r.active,
});

export const drawRaw = (r: Row<'draws'>) => ({
  id: r.id,
  number: r.number,
  mode: r.mode,
  teamA: [r.team_a_1, r.team_a_2],
  teamB: [r.team_b_1, r.team_b_2],
  // The schema guarantees the three are all set or all null.
  extras:
    r.drive_a === null
      ? null
      : { driveA: r.drive_a, driveB: r.drive_b, server: r.server, clauseId: r.clause_id },
  createdBy: r.created_by,
  createdAt: r.created_at,
});

/** `played_at` comes back as `YYYY-MM-DDTHH:mm:ss`; the domain keeps minutes. */
const MINUTES = 'YYYY-MM-DDTHH:mm'.length;

export const matchRaw = (r: Row<'matches'>, sets: readonly Row<'match_sets'>[]) => ({
  id: r.id,
  number: r.number,
  playedAt: r.played_at.slice(0, MINUTES),
  placeId: r.place_id,
  format: r.format,
  drawId: r.draw_id,
  teamA: [r.team_a_1, r.team_a_2],
  teamB: [r.team_b_1, r.team_b_2],
  sets: [...sets]
    .sort((a, b) => a.set_no - b.set_no)
    .map((s) => ({
      gamesA: s.games_a,
      gamesB: s.games_b,
      tiebreak:
        s.tiebreak_a === null || s.tiebreak_b === null
          ? null
          : { pointsA: s.tiebreak_a, pointsB: s.tiebreak_b },
    })),
  clauseId: r.clause_id,
  note: r.note,
  createdBy: r.created_by,
  createdAt: r.created_at,
});
