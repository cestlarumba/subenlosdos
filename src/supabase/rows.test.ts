import { drawRaw, matchRaw, type Row } from './rows';

const draw: Row<'draws'> = {
  id: 'd-1',
  number: 1,
  mode: 'random',
  team_a_1: 'a',
  team_a_2: 'b',
  team_b_1: 'c',
  team_b_2: 'd',
  drive_a: null,
  drive_b: null,
  server: null,
  clause_id: null,
  created_by: 'a',
  created_at: '2026-12-20T18:00:00+00:00',
};

const match: Row<'matches'> = {
  id: 'm-1',
  number: 1,
  played_at: '2026-12-20T19:30:00',
  place_id: 'pl-1',
  format: 'full',
  draw_id: null,
  team_a_1: 'a',
  team_a_2: 'b',
  team_b_1: 'c',
  team_b_2: 'd',
  clause_id: null,
  note: null,
  created_by: 'a',
  created_at: '2026-12-20T21:00:00+00:00',
};

const set = (set_no: number, games_a: number, games_b: number, tb?: [number, number]) => ({
  match_id: 'm-1',
  set_no,
  games_a,
  games_b,
  tiebreak_a: tb?.[0] ?? null,
  tiebreak_b: tb?.[1] ?? null,
});

describe('drawRaw', () => {
  it('has no extras when the extras columns are empty', () => {
    expect(drawRaw(draw)).toMatchObject({ teamA: ['a', 'b'], teamB: ['c', 'd'], extras: null });
  });

  it('groups the extras columns', () => {
    const withExtras = { ...draw, drive_a: 'b', drive_b: 'c', server: 'a', clause_id: 'c-1' };
    expect(drawRaw(withExtras).extras).toEqual({
      driveA: 'b',
      driveB: 'c',
      server: 'a',
      clauseId: 'c-1',
    });
  });
});

describe('matchRaw', () => {
  it('keeps minutes, orders sets and pairs tie-break points', () => {
    expect(matchRaw(match, [set(2, 7, 6, [7, 4]), set(1, 6, 4)])).toMatchObject({
      playedAt: '2026-12-20T19:30',
      sets: [
        { gamesA: 6, gamesB: 4, tiebreak: null },
        { gamesA: 7, gamesB: 6, tiebreak: { pointsA: 7, pointsB: 4 } },
      ],
    });
  });
});
