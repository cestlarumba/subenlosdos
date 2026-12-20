/**
 * The data contract screens depend on. Adapters (local JSON now, Supabase later) implement it;
 * nothing outside src/data knows which one is active. All methods are async so a network
 * adapter fits without changing callers.
 */
import type { Match, MatchId, Player } from '@/domain/types';

export interface PlayerRepository {
  list(): Promise<readonly Player[]>;
}

export interface MatchRepository {
  /** All matches, in no guaranteed order (sorting is a domain concern). */
  list(): Promise<readonly Match[]>;
  get(id: MatchId): Promise<Match | null>;
}

export interface Repositories {
  readonly players: PlayerRepository;
  readonly matches: MatchRepository;
}
