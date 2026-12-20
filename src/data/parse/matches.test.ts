import { parseMatches } from './matches';
import { DataError } from './primitives';
import { clauses, draws, places, players } from './testRefs';

const refs = { players, places, clauses, draws };

const validMatch = {
  id: 'm1',
  number: 1,
  playedAt: '2026-12-17T19:30',
  placeId: 'pl-1',
  format: 'full',
  drawId: null,
  teamA: ['a', 'b'],
  teamB: ['c', 'd'],
  sets: [
    { gamesA: 7, gamesB: 6, tiebreak: { pointsA: 7, pointsB: 4 } },
    { gamesA: 6, gamesB: 4, tiebreak: null },
  ],
  clauseId: 'c-gold',
  note: null,
  createdBy: 'a',
  createdAt: '2026-12-17T21:00:00Z',
};

const parseOne = (override: object) => parseMatches([{ ...validMatch, ...override }], refs);

describe('parseMatches', () => {
  it('accepts a valid match', () => {
    const [match] = parseMatches([validMatch], refs);
    expect(match?.sets[0]?.tiebreak).toEqual({ pointsA: 7, pointsB: 4 });
    expect(match?.clauseId).toBe('c-gold');
    expect(match?.placeId).toBe('pl-1');
  });

  it('accepts a leap day and the last minute of the day', () => {
    expect(parseOne({ playedAt: '2028-02-29T23:59' })[0]?.playedAt).toBe('2028-02-29T23:59');
  });

  it('accepts an inactive clause (history keeps its labels)', () => {
    expect(parseOne({ clauseId: 'c-old' })[0]?.clauseId).toBe('c-old');
  });

  it('accepts a match settling a draw, with the pairs in either order', () => {
    expect(parseOne({ drawId: 'd1', teamA: ['d', 'c'], teamB: ['b', 'a'] })[0]?.drawId).toBe('d1');
  });

  it.each([
    ['unknown player', { teamB: ['c', 'zz'] }, /unknown player "zz"/],
    ['same player twice', { teamB: ['a', 'd'] }, /four players must be different/],
    ['team of three', { teamA: ['a', 'b', 'c'] }, /exactly 2 players/],
    ['a date without time', { playedAt: '2026-12-17' }, /YYYY-MM-DDTHH:mm/],
    ['a time zone', { playedAt: '2026-12-17T19:30:00Z' }, /YYYY-MM-DDTHH:mm/],
    ['a day that does not exist', { playedAt: '2026-02-31T19:30' }, /YYYY-MM-DDTHH:mm/],
    ['a time that does not exist', { playedAt: '2026-12-17T24:00' }, /YYYY-MM-DDTHH:mm/],
    ['month 13', { playedAt: '2026-13-01T19:30' }, /YYYY-MM-DDTHH:mm/],
    ['no place', { placeId: null }, /placeId: expected a non-empty string/],
    ['unknown place', { placeId: 'pl-moon' }, /unknown place "pl-moon"/],
    ['unknown format', { format: 'pro-set' }, /format: expected one of full, superTiebreak/],
    ['negative games', { sets: [{ gamesA: -1, gamesB: 6, tiebreak: null }] }, /non-negative/],
    ['unknown clause', { clauseId: 'c-beer' }, /unknown clause "c-beer"/],
    ['unknown draw', { drawId: 'd9' }, /unknown draw "d9"/],
    [
      'pairs that differ from its draw',
      { drawId: 'd1', teamB: ['c', 'b'], teamA: ['a', 'd'] },
      /pairs differ from draw "d1"/,
    ],
  ])('rejects %s', (_label, override, message) => {
    expect(() => parseOne(override)).toThrow(message);
  });

  it('rejects two matches for one draw, and repeated acta numbers', () => {
    const settled = { ...validMatch, drawId: 'd1' };
    expect(() => parseMatches([settled, { ...settled, id: 'm2', number: 2 }], refs)).toThrow(
      /duplicate drawId "d1"/,
    );
    expect(() => parseMatches([validMatch, { ...validMatch, id: 'm2' }], refs)).toThrow(
      /duplicate number 1/,
    );
  });

  it('throws DataError so callers can tell bad data from bugs', () => {
    expect(() => parseMatches('nope', refs)).toThrow(DataError);
  });
});

describe('parseMatches (scores)', () => {
  const superDecider = { gamesA: 0, gamesB: 1, tiebreak: { pointsA: 8, pointsB: 10 } };
  const split = [
    { gamesA: 6, gamesB: 4, tiebreak: null },
    { gamesA: 4, gamesB: 6, tiebreak: null },
  ];

  it('validates the decider against the match format', () => {
    expect(parseOne({ format: 'superTiebreak', sets: [...split, superDecider] })).toHaveLength(1);
    expect(() => parseOne({ format: 'full', sets: [...split, superDecider] })).toThrow(
      /invalid-set/,
    );
  });

  it.each([
    ['no sets', { sets: [] }, /no-sets/],
    ['6–6 without tie-break', { sets: [{ gamesA: 6, gamesB: 6, tiebreak: null }] }, /invalid-set/],
    ['an unfinished match', { sets: split }, /no winner/],
  ])('rejects %s', (_label, override, message) => {
    expect(() => parseOne(override)).toThrow(message);
  });
});
