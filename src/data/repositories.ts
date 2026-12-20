/**
 * The data contract screens depend on. Adapters (local JSON now, Supabase later) implement it;
 * nothing outside src/data knows which one is active. All methods are async so a network
 * adapter fits without changing callers.
 */
import type { Clause, Draw, DrawId, Match, MatchId, Place, Player } from '@/domain/types';

export interface ListRepository<T> {
  /** All records, in no guaranteed order (sorting is a domain concern). */
  list(): Promise<readonly T[]>;
}

export interface LookupRepository<T, Id> extends ListRepository<T> {
  get(id: Id): Promise<T | null>;
}

export type PlayerRepository = ListRepository<Player>;
/** Includes inactive places, so old matches keep their labels. */
export type PlaceRepository = ListRepository<Place>;
/** Includes inactive clauses, so old matches keep their labels. */
export type ClauseRepository = ListRepository<Clause>;
export type DrawRepository = LookupRepository<Draw, DrawId>;
export type MatchRepository = LookupRepository<Match, MatchId>;

export interface Repositories {
  readonly players: PlayerRepository;
  readonly places: PlaceRepository;
  readonly clauses: ClauseRepository;
  readonly draws: DrawRepository;
  readonly matches: MatchRepository;
}
