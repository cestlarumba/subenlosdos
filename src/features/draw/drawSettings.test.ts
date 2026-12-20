import type { PlayerId } from '@/domain/types';
import { sequence } from '@/test/random';
import { pairingFromChoice, toggleChoice } from '@/domain/draw';
import { decreeFor, initialSettings, modesFor } from './drawSettings';

const ids = ['a', 'b', 'c', 'd'] as PlayerId[];
const [a, b, c, d] = ids as [PlayerId, PlayerId, PlayerId, PlayerId];
const data = { players: ids, matches: [], clauses: [] };

describe('draw settings', () => {
  it('offers «A dedo» to the admin only', () => {
    expect(modesFor(true)).toEqual(['leastPlayed', 'random', 'manual']);
    expect(modesFor(false)).toEqual(['leastPlayed', 'random']);
  });

  it('keeps at most the two newest manual picks, and toggles them off', () => {
    expect(toggleChoice([a, b], c)).toEqual([b, c]);
    expect(toggleChoice([a, b], a)).toEqual([b]);
  });

  it('builds the manual pairs only once two players are chosen', () => {
    expect(pairingFromChoice(ids, [a])).toBeNull();
    expect(pairingFromChoice(ids, [d, b])).toEqual({ teamA: [d, b], teamB: [a, c] });
  });

  it('waits for the manual pairs, then rolls around them', () => {
    const manual = { ...initialSettings, mode: 'manual' as const, withExtras: false };
    expect(decreeFor(manual, data, sequence(0.5))).toBeNull();
    expect(decreeFor({ ...manual, manualA: [a, c] }, data, sequence(0.5))).toMatchObject({
      teamA: [a, c],
      teamB: [b, d],
      extras: null,
    });
  });
});
