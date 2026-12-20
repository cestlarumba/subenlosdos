/**
 * Supabase adapter: reads the club from the database (RLS: any signed-in member may read).
 * Always live (CLAUDE.md "PWA constraints"): nothing is cached between screens, but calls made
 * at the same moment (one screen's several hooks) share a single round of queries.
 */
import type { ClubClient } from '@/supabase/client';
import { catalogRaw, drawRaw, matchRaw, playerRaw, type Row } from '@/supabase/rows';
import { clubRepositories } from '../clubRepositories';
import { parseClub, type Club } from '../parse';
import type { Repositories } from '../repositories';

interface QueryResult<T> {
  readonly data: T[] | null;
  readonly error: { readonly message: string } | null;
}

async function rows<T>(table: string, query: PromiseLike<QueryResult<T>>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw new Error(`Reading ${table}: ${error.message}`);
  return data ?? [];
}

async function fetchClub(client: ClubClient): Promise<Club> {
  const [players, places, clauses, draws, matches, sets] = await Promise.all([
    rows('players', client.from('players').select()),
    rows('places', client.from('places').select()),
    rows('clauses', client.from('clauses').select()),
    rows('draws', client.from('draws').select()),
    rows('matches', client.from('matches').select()),
    rows('match_sets', client.from('match_sets').select()),
  ]);
  const setsByMatch = new Map<string, Row<'match_sets'>[]>();
  for (const set of sets) {
    setsByMatch.set(set.match_id, [...(setsByMatch.get(set.match_id) ?? []), set]);
  }
  return parseClub({
    players: players.map(playerRaw),
    places: places.map(catalogRaw),
    clauses: clauses.map(catalogRaw),
    draws: draws.map(drawRaw),
    matches: matches.map((m) => matchRaw(m, setsByMatch.get(m.id) ?? [])),
  });
}

/**
 * `getClient` is called on first use, inside the async load: missing settings reject (→ the
 * screen's error state) instead of throwing during render.
 */
export function createSupabaseRepositories(getClient: () => ClubClient): Repositories {
  let inFlight: Promise<Club> | undefined;
  return clubRepositories(() => {
    inFlight ??= (async () => fetchClub(getClient()))().finally(() => {
      inFlight = undefined;
    });
    return inFlight;
  });
}
