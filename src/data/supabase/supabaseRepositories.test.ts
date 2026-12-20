import { fakeSupabase } from '@/test/fakeSupabase';
import { DataError } from '../parse';
import { createSupabaseRepositories } from './supabaseRepositories';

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
    const repos = createSupabaseRepositories(fakeSupabase({ tables }).client);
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
    const repos = createSupabaseRepositories(fake.client);
    await Promise.all([repos.players.list(), repos.matches.list(), repos.places.list()]);
    expect(fake.calls.select).toBe(6);
    await repos.players.list();
    expect(fake.calls.select).toBe(12);
  });

  it('rejects with the table name when a read fails', async () => {
    const repos = createSupabaseRepositories(fakeSupabase({ tables, failing: 'draws' }).client);
    await expect(repos.players.list()).rejects.toThrow('Reading draws: boom');
  });

  it('rejects bad rows at the boundary', async () => {
    const broken = { ...tables, match_sets: [] };
    const repos = createSupabaseRepositories(fakeSupabase({ tables: broken }).client);
    await expect(repos.matches.list()).rejects.toThrow(DataError);
  });
});
