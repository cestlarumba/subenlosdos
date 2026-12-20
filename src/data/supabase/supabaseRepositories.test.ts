import type { MatchId } from '@/domain/types';
import { fakeSupabase } from '@/test/fakeSupabase';
import { DataError } from '../parse';
import type { NewDraw, NewMatch } from '../repositories';
import { createSupabaseRepositories } from './supabaseRepositories';

/** One fake per adapter: the adapter asks for its client on every call. */
const once = (options: Parameters<typeof fakeSupabase>[0]) => {
  const { client } = fakeSupabase(options);
  return () => client;
};

const players = ['a', 'b', 'c', 'd'].map((id) => ({
  id,
  name: id.toUpperCase(),
  user_id: null,
  role: 'member',
}));
const team = { team_a_1: 'a', team_a_2: 'b', team_b_1: 'c', team_b_2: 'd' };
const tables = {
  players,
  places: [{ id: 'pl-1', name: 'Pista', active: true }],
  clauses: [],
  draws: [],
  matches: [
    {
      id: 'm-1',
      number: 1,
      played_at: '2026-12-20T19:30:00',
      place_id: 'pl-1',
      format: 'full',
      draw_id: null,
      ...team,
      clause_id: null,
      note: null,
      created_by: 'a',
      created_at: '2026-12-20T21:00:00+00:00',
    },
  ],
  match_sets: [
    { match_id: 'm-1', set_no: 2, games_a: 6, games_b: 3, tiebreak_a: null, tiebreak_b: null },
    { match_id: 'm-1', set_no: 1, games_a: 6, games_b: 4, tiebreak_a: null, tiebreak_b: null },
  ],
};

describe('createSupabaseRepositories', () => {
  it('reads the club through the same parsers as the JSON data', async () => {
    const repos = createSupabaseRepositories(once({ tables }));
    const [match] = await repos.matches.list();
    expect(match).toMatchObject({
      playedAt: '2026-12-20T19:30',
      teamA: ['a', 'b'],
      sets: [
        { gamesA: 6, gamesB: 4 },
        { gamesA: 6, gamesB: 3 },
      ],
    });
    expect(await repos.matches.get('m-1' as never)).toEqual(match);
    expect((await repos.places.list()).map((p) => p.name)).toEqual(['Pista']);
  });

  it('shares one round of queries between simultaneous calls, then reads live again', async () => {
    const fake = fakeSupabase({ tables });
    const repos = createSupabaseRepositories(() => fake.client);
    await Promise.all([repos.players.list(), repos.matches.list(), repos.places.list()]);
    expect(fake.calls.select).toBe(6);
    await repos.players.list();
    expect(fake.calls.select).toBe(12);
  });

  it('rejects with the table name when a read fails', async () => {
    const repos = createSupabaseRepositories(once({ tables, failing: 'draws' }));
    await expect(repos.players.list()).rejects.toThrow('Reading draws: boom');
  });

  it('rejects, instead of throwing, when the client cannot be created', async () => {
    const repos = createSupabaseRepositories(() => {
      throw new Error('missing settings');
    });
    await expect(repos.players.list()).rejects.toThrow('missing settings');
  });

  it('rejects bad rows at the boundary', async () => {
    const broken = { ...tables, match_sets: [] };
    const repos = createSupabaseRepositories(once({ tables: broken }));
    await expect(repos.matches.list()).rejects.toThrow(DataError);
  });

  describe('saving', () => {
    const newMatch = {
      playedAt: '2026-12-21T19:30',
      placeId: 'pl-1',
      format: 'full',
      drawId: null,
      teamA: ['a', 'b'],
      teamB: ['c', 'd'],
      sets: [
        { gamesA: 6, gamesB: 4, tiebreak: null },
        { gamesA: 6, gamesB: 2, tiebreak: null },
      ],
      clauseId: null,
      note: null,
    } as unknown as NewMatch;

    it('validates, then calls record_match and returns the saved id and number', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      expect(await repos.matches.create(newMatch, 'k-1')).toEqual({ id: 'new-id', number: 99 });
      expect(fake.calls.rpc).toEqual([
        { fn: 'record_match', args: { key: 'k-1', match: newMatch } },
      ]);
    });

    it('answers a retry whose first save landed, without validating or saving again', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      // m-1 already exists: a retry with its key returns it, even though it's "already used".
      expect(await repos.matches.create(newMatch, 'm-1')).toEqual({ id: 'm-1', number: 1 });
      expect(fake.calls.rpc).toEqual([]);
    });

    it('rejects an unfinished score before calling the database', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      const unfinished = { ...newMatch, sets: newMatch.sets.slice(0, 1) };
      await expect(repos.matches.create(unfinished, 'k-1')).rejects.toThrow(DataError);
      expect(fake.calls.rpc).toEqual([]);
    });

    it('reports database refusals (e.g. not the admin)', async () => {
      const refused = { data: null, error: { message: 'row-level security' } };
      const repos = createSupabaseRepositories(once({ tables, rpcResult: refused }));
      await expect(repos.matches.create(newMatch, 'k-1')).rejects.toThrow(
        'Saving (record_match): row-level security',
      );
    });

    it('accepts a draw through accept_draw', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      const draw = { mode: 'random', teamA: ['a', 'b'], teamB: ['c', 'd'], extras: null };
      expect(await repos.draws.create(draw as unknown as NewDraw, 'k-2')).toEqual({
        id: 'new-id',
        number: 99,
      });
      expect(fake.calls.rpc[0]).toMatchObject({ fn: 'accept_draw', args: { key: 'k-2' } });
    });
  });

  describe('editing and deleting', () => {
    const edited = {
      playedAt: '2026-12-20T20:00',
      placeId: 'pl-1',
      format: 'full',
      drawId: null,
      teamA: ['a', 'b'],
      teamB: ['c', 'd'],
      sets: [
        { gamesA: 4, gamesB: 6, tiebreak: null },
        { gamesA: 3, gamesB: 6, tiebreak: null },
      ],
      clauseId: null,
      note: 'Corregida',
    } as unknown as NewMatch;

    it('validates an edit, then calls update_match', async () => {
      const fake = fakeSupabase({
        tables,
        rpcResult: { data: { id: 'm-1', number: 1 }, error: null },
      });
      const repos = createSupabaseRepositories(() => fake.client);
      expect(await repos.matches.update('m-1' as MatchId, edited)).toEqual({
        id: 'm-1',
        number: 1,
      });
      expect(fake.calls.rpc).toEqual([{ fn: 'update_match', args: { id: 'm-1', match: edited } }]);
    });

    it('refuses to edit an acta that is not there, before calling the database', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      await expect(repos.matches.update('m-9' as MatchId, edited)).rejects.toThrow(/not found/);
      expect(fake.calls.rpc).toEqual([]);
    });

    it('deletes an acta', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      await repos.matches.remove('m-1' as MatchId);
      expect(fake.calls.delete).toEqual([{ table: 'matches', filters: [['id', 'm-1']] }]);
      expect(await repos.matches.list()).toEqual([]);
    });

    it('treats an already-deleted acta as deleted (a retry)', async () => {
      const fake = fakeSupabase({ tables });
      const repos = createSupabaseRepositories(() => fake.client);
      await expect(repos.matches.remove('m-9' as MatchId)).resolves.toBeUndefined();
    });

    it('reports a delete the access rules refused (nothing deleted, still there)', async () => {
      const fake = fakeSupabase({ tables, deniedDeletes: true });
      const repos = createSupabaseRepositories(() => fake.client);
      await expect(repos.matches.remove('m-1' as MatchId)).rejects.toThrow(/not allowed/);
    });
  });
});
