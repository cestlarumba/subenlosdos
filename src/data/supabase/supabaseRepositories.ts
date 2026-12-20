/**
 * Supabase adapter: reads the club from the database (RLS: any signed-in member may read).
 * Always live (CLAUDE.md "PWA constraints"): nothing is cached between screens, but calls made
 * at the same moment (one screen's several hooks) share a single round of queries.
 */
import type { ClubClient } from '@/supabase/client';
import { catalogRaw, drawRaw, matchRaw, playerRaw, type Row } from '@/supabase/rows';
import { clubRepositories } from '../clubRepositories';
import type { DrawId, MatchId } from '@/domain/types';
import type { Json } from '@/supabase/database.types';
import { parseClub, parseNewDraw, parseNewMatch, validationMeta, type Club } from '../parse';
import { count, text } from '../parse/primitives';
import type { Repositories, Saved } from '../repositories';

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

/** The `{ id, number }` the save functions return. */
function savedFrom<Id extends string>(data: unknown, what: string): Saved<Id> {
  const raw = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
  return {
    id: text(raw.id, `${what}.id`) as Id,
    number: count(raw.number, `${what}.number`),
  };
}

async function call(
  client: ClubClient,
  fn: 'record_match' | 'accept_draw',
  args: { key: string; match: Json } | { key: string; draw: Json },
): Promise<unknown> {
  const { data, error } = await client.rpc(fn, args as never);
  if (error) throw new Error(`Saving (${fn}): ${error.message}`);
  return data;
}

/**
 * `getClient` is called on first use, inside async work: missing settings reject (→ the
 * screen's error state) instead of throwing during render.
 */
export function createSupabaseRepositories(getClient: () => ClubClient): Repositories {
  let inFlight: Promise<Club> | undefined;
  const load = () => {
    inFlight ??= (async () => fetchClub(getClient()))().finally(() => {
      inFlight = undefined;
    });
    return inFlight;
  };

  return clubRepositories(load, {
    createMatch: async (input, key) => {
      const club = await load();
      // A retry of a save that already landed: answer with it (validating again would trip
      // over the saved acta itself, e.g. "draw already settled").
      const already = club.matches.find((m) => m.id === key);
      if (already) return { id: already.id, number: already.number };
      // Same rules as on read: catch mistakes here, with a clear message, before the round trip.
      parseNewMatch(club, input, validationMeta(club, 'match'));
      const data = await call(getClient(), 'record_match', {
        key,
        match: input as unknown as Json,
      });
      return savedFrom<MatchId>(data, 'record_match');
    },
    createDraw: async (input, key) => {
      const club = await load();
      const already = club.draws.find((d) => d.id === key);
      if (already) return { id: already.id, number: already.number };
      parseNewDraw(club, input, validationMeta(club, 'draw'));
      const data = await call(getClient(), 'accept_draw', {
        key,
        draw: input as unknown as Json,
      });
      return savedFrom<DrawId>(data, 'accept_draw');
    },
  });
}
