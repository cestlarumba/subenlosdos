import { DataError, parseMatches, parsePlayers } from './parse';

const players = parsePlayers([
  { id: 'a', name: 'A', userId: 'u-a' },
  { id: 'b', name: 'B', userId: null },
  { id: 'c', name: 'C', userId: 'u-c' },
  { id: 'd', name: 'D', userId: 'u-d' },
]);

const validMatch = {
  id: 'm1',
  number: 1,
  playedAt: '2026-12-17',
  teamA: ['a', 'b'],
  teamB: ['c', 'd'],
  sets: [
    { gamesA: 7, gamesB: 6, tiebreak: { pointsA: 7, pointsB: 4 } },
    { gamesA: 6, gamesB: 4, tiebreak: null },
  ],
  clause: 'golden-point',
  note: null,
  createdBy: 'a',
  createdAt: '2026-12-17T21:00:00Z',
};

describe('parsePlayers', () => {
  it('accepts valid players and keeps null userIds', () => {
    expect(players).toHaveLength(4);
    expect(players[1]?.userId).toBeNull();
  });

  it('rejects duplicate ids', () => {
    expect(() =>
      parsePlayers([
        { id: 'a', name: 'A', userId: null },
        { id: 'a', name: 'A2', userId: null },
      ]),
    ).toThrow(/duplicate id "a"/);
  });

  it('rejects missing names with the path of the bad value', () => {
    expect(() => parsePlayers([{ id: 'a', name: '', userId: null }])).toThrow(
      'Invalid data at players[0].name: expected a non-empty string',
    );
  });
});

describe('parseMatches', () => {
  it('accepts a valid match', () => {
    const [match] = parseMatches([validMatch], players);
    expect(match?.sets[0]?.tiebreak).toEqual({ pointsA: 7, pointsB: 4 });
    expect(match?.clause).toBe('golden-point');
  });

  it.each([
    ['unknown player', { teamB: ['c', 'zz'] }, /unknown player "zz"/],
    ['same player twice', { teamB: ['a', 'd'] }, /four players must be different/],
    ['team of three', { teamA: ['a', 'b', 'c'] }, /exactly 2 players/],
    ['bad date', { playedAt: '17/12/2026' }, /YYYY-MM-DD/],
    ['negative games', { sets: [{ gamesA: -1, gamesB: 6, tiebreak: null }] }, /non-negative/],
    ['unknown clause', { clause: 'free-beer' }, /unknown clause "free-beer"/],
  ])('rejects %s', (_label, override, message) => {
    expect(() => parseMatches([{ ...validMatch, ...override }], players)).toThrow(message);
  });

  it('throws DataError so callers can tell bad data from bugs', () => {
    expect(() => parseMatches('nope', players)).toThrow(DataError);
  });
});

describe('parseMatches (scores)', () => {
  it.each([
    ['no sets', { sets: [] }, /no-sets/],
    ['6–6 without tie-break', { sets: [{ gamesA: 6, gamesB: 6, tiebreak: null }] }, /invalid-set/],
    [
      'an unfinished match',
      {
        sets: [
          { gamesA: 6, gamesB: 4, tiebreak: null },
          { gamesA: 4, gamesB: 6, tiebreak: null },
        ],
      },
      /no winner/,
    ],
  ])('rejects %s', (_label, override, message) => {
    expect(() => parseMatches([{ ...validMatch, ...override }], players)).toThrow(message);
  });
});
