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
/** What the admin fills in. Number, author and time are assigned when saving. */
export type NewMatch = Omit<Match, 'id' | 'number' | 'createdBy' | 'createdAt'>;
export type NewDraw = Omit<Draw, 'id' | 'number' | 'createdBy' | 'createdAt'>;

/** What a save returns: enough to confirm («Acta nº 7 levantada») and link to it. */
export interface Saved<Id> {
  readonly id: Id;
  readonly number: number;
}

export interface DrawRepository extends LookupRepository<Draw, DrawId> {
  /**
   * Admin only (enforced by the database). Validated before it is sent. `key` (one per
   * decree, see newSaveKey) makes retries safe: the same key returns the draw already saved.
   */
  create(draw: NewDraw, key: string): Promise<Saved<DrawId>>;
  /** Admin only. Only a draw still waiting for its acta: one with an acta is refused. */
  remove(id: DrawId): Promise<void>;
}

export interface MatchRepository extends LookupRepository<Match, MatchId> {
  /** Admin only. Validated before it is sent. `key`: one per draft (see DrawRepository). */
  create(match: NewMatch, key: string): Promise<Saved<MatchId>>;
  /** Admin only. Replaces details and sets; number and author stay. Validated before sending. */
  update(id: MatchId, match: NewMatch): Promise<Saved<MatchId>>;
  /** Admin only. Its sets go with it; a draw it settled is pending again. */
  remove(id: MatchId): Promise<void>;
}

export interface Repositories {
  readonly players: PlayerRepository;
  readonly places: PlaceRepository;
  readonly clauses: ClauseRepository;
  readonly draws: DrawRepository;
  readonly matches: MatchRepository;
}
