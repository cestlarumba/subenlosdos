import { matchResult, setResult } from './scoring';
import type { SetScore } from './types';

const set = (gamesA: number, gamesB: number, tb?: [number, number]): SetScore => ({
  gamesA,
  gamesB,
  tiebreak: tb ? { pointsA: tb[0], pointsB: tb[1] } : null,
});

describe('setResult (regular sets)', () => {
  it.each([
    [set(6, 0), 'A'],
    [set(6, 4), 'A'],
    [set(4, 6), 'B'],
    [set(7, 5), 'A'],
    [set(6, 7), 'B'],
    [set(7, 6, [7, 4]), 'A'],
    [set(7, 6, [12, 10]), 'A'],
    [set(6, 7, [5, 7]), 'B'],
  ])('accepts %o → %s', (s, winner) => {
    expect(setResult(s, 0, 'full')).toEqual({ valid: true, winner });
  });

  it.each([
    ['6–5', set(6, 5)],
    ['6–6', set(6, 6)],
    ['8–6', set(8, 6)],
    ['9–0', set(9, 0)],
    ['0–0', set(0, 0)],
    ['tie-break on a 6–4 set', set(6, 4, [7, 4])],
    ['tie-break won by the set loser', set(7, 6, [4, 7])],
    ['tie-break without a 2-point margin', set(7, 6, [7, 6])],
    ['tie-break that ran past a 2-point lead', set(7, 6, [11, 7])],
  ])('rejects %s', (_label, s) => {
    expect(setResult(s, 0, 'full')).toEqual({ valid: false });
  });
});

describe('setResult (super tie-break decider)', () => {
  it('accepts a 1–0 set with a valid super tie-break in the third set', () => {
    expect(setResult(set(1, 0, [10, 8]), 2, 'superTiebreak')).toEqual({ valid: true, winner: 'A' });
  });

  it('rejects a full set as the decider', () => {
    expect(setResult(set(6, 4), 2, 'superTiebreak')).toEqual({ valid: false });
  });

  it('still uses regular sets before the decider', () => {
    expect(setResult(set(6, 4), 0, 'superTiebreak')).toEqual({ valid: true, winner: 'A' });
  });

  it('rejects a super tie-break when the match is played to a full third set', () => {
    expect(setResult(set(1, 0, [10, 8]), 2, 'full')).toEqual({ valid: false });
  });
});

describe('matchResult', () => {
  it('validates the decider against the match format', () => {
    const decider = set(0, 1, [8, 10]);
    expect(matchResult([set(6, 4), set(4, 6), decider], 'superTiebreak')).toMatchObject({
      status: 'won',
      winner: 'B',
    });
    expect(matchResult([set(6, 4), set(4, 6), decider], 'full')).toEqual({
      status: 'invalid',
      reason: 'invalid-set',
    });
  });

  it('derives a straight-sets winner', () => {
    expect(matchResult([set(6, 4), set(6, 3)], 'full')).toEqual({
      status: 'won',
      winner: 'A',
      setsA: 2,
      setsB: 0,
    });
  });

  it('derives a three-set winner', () => {
    expect(matchResult([set(6, 4), set(3, 6), set(5, 7)], 'full')).toEqual({
      status: 'won',
      winner: 'B',
      setsA: 1,
      setsB: 2,
    });
  });

  it('reports 1–1 as incomplete', () => {
    expect(matchResult([set(6, 4), set(3, 6)], 'full')).toEqual({ status: 'incomplete' });
  });

  it.each([
    ['no sets', [], 'no-sets'],
    ['an invalid set', [set(6, 4), set(6, 6)], 'invalid-set'],
    ['a set after the match was decided', [set(6, 4), set(6, 4), set(6, 0)], 'set-after-decided'],
    ['four sets', [set(6, 4), set(4, 6), set(6, 4), set(6, 4)], 'too-many-sets'],
  ])('rejects %s', (_label, sets, reason) => {
    expect(matchResult(sets, 'full')).toEqual({ status: 'invalid', reason });
  });
});
