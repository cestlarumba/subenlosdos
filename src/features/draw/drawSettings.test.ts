import type { PlayerId } from '@/domain/types';
import { sequence } from '@/test/random';
import { EMPTY_LINEUP } from '@/domain/lineup';
import { decreeFor, initialSettings, modesFor } from './drawSettings';

const ids = ['a', 'b', 'c', 'd'] as PlayerId[];
const [a, b, c, d] = ids as [PlayerId, PlayerId, PlayerId, PlayerId];
const data = { players: ids, matches: [], clauses: [] };

describe('draw settings', () => {
  it('offers «A dedo» to the admin only', () => {
    expect(modesFor(true)).toEqual(['leastPlayed', 'random', 'manual']);
    expect(modesFor(false)).toEqual(['leastPlayed', 'random']);
  });

  it('waits for the manual pairs, then rolls around them', () => {
    const manual = { ...initialSettings, mode: 'manual' as const, withExtras: false };
    expect(decreeFor(manual, data, sequence(0.5))).toBeNull();
    expect(
      decreeFor({ ...manual, lineup: { ...EMPTY_LINEUP, driveA: a } }, data, sequence(0.5)),
    ).toBeNull();
    const lineup = { driveA: c, backhandA: a, driveB: d, backhandB: b };
    expect(decreeFor({ ...manual, lineup }, data, sequence(0.5))).toMatchObject({
      teamA: [c, a],
      teamB: [d, b],
      extras: null,
    });
  });
});
