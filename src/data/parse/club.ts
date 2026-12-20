import type { Clause, Draw, Match, Place, Player } from '@/domain/types';
import { parseClauses, parsePlaces } from './catalog';
import { parseDraws } from './draws';
import { parseMatches } from './matches';
import { parsePlayers } from './players';

/** Everything the club has, unvalidated: JSON files or database rows in the JSON shape. */
export interface RawClub {
  readonly players: unknown;
  readonly places: unknown;
  readonly clauses: unknown;
  readonly draws: unknown;
  readonly matches: unknown;
}

export interface Club {
  readonly players: readonly Player[];
  readonly places: readonly Place[];
  readonly clauses: readonly Clause[];
  readonly draws: readonly Draw[];
  readonly matches: readonly Match[];
}

/** Validates the whole club, references included (a match's players must exist, …). */
export function parseClub(raw: RawClub): Club {
  const players = parsePlayers(raw.players);
  const places = parsePlaces(raw.places);
  const clauses = parseClauses(raw.clauses);
  const draws = parseDraws(raw.draws, { players, clauses });
  const matches = parseMatches(raw.matches, { players, places, clauses, draws });
  return { players, places, clauses, draws, matches };
}
