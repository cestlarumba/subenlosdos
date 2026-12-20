import { DataError } from './primitives';
import { parseDraws } from './draws';
import { clauses, players, validDraw } from './testRefs';

const parse = (draw: object) => parseDraws([draw], { players, clauses });

describe('parseDraws', () => {
  it('accepts a draw with extras, and one without', () => {
    const [withExtras] = parse(validDraw);
    expect(withExtras?.extras).toEqual({
      driveA: 'a',
      driveB: 'd',
      server: 'c',
      clauseId: 'c-gold',
    });
    expect(parse({ ...validDraw, mode: 'manual', extras: null })[0]?.extras).toBeNull();
  });

  it.each([
    ['drive player from the other pair', { driveA: 'c' }, /driveA: "c" is not one of a, b/],
    ['server outside the match', { server: 'zz' }, /server: "zz" is not one of/],
    ['unknown clause', { clauseId: 'c-beer' }, /unknown clause "c-beer"/],
  ])('rejects %s', (_label, extras, message) => {
    expect(() => parse({ ...validDraw, extras: { ...validDraw.extras, ...extras } })).toThrow(
      message,
    );
  });

  it('rejects an unknown mode', () => {
    expect(() => parse({ ...validDraw, mode: 'coin' })).toThrow(
      /draws\[0\]\.mode: expected one of/,
    );
  });

  it('rejects repeated players and repeated numbers', () => {
    expect(() => parse({ ...validDraw, teamB: ['a', 'c'] })).toThrow(/four players/);
    expect(() => parseDraws([validDraw, { ...validDraw, id: 'd2' }], { players, clauses })).toThrow(
      /duplicate number 1/,
    );
  });

  it('throws DataError', () => {
    expect(() => parseDraws('nope', { players, clauses })).toThrow(DataError);
  });
});
