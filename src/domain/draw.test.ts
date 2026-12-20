import { clause, draw, match, sets } from '@/test/fixtures';
import { sequence } from '@/test/random';
import {
  clauseOptions,
  drawHistory,
  leastPlayedSplits,
  nextDrawNumber,
  pendingDraws,
  rollDecree,
  rollPairing,
  sameSplit,
  sidePicker,
  splits,
  timesPlayed,
  type Pairing,
} from './draw';
import type { Lineup } from './lineup';
import type { DrawId, PlayerId, Team } from './types';

const ids = ['a', 'b', 'c', 'd'] as PlayerId[];
const team = (x: string, y: string) => [x, y] as unknown as Team;
const pairing = (a: [string, string], b: [string, string]): Pairing => ({
  teamA: team(...a),
  teamB: team(...b),
});
const played = (a: [string, string], b: [string, string]) => match(a, b, sets([6, 4], [6, 4]));

describe('pendingDraws', () => {
  it('keeps draws no match points to, oldest first', () => {
    const first = draw({ id: 'd-1' as DrawId, number: 1 });
    const second = draw({ id: 'd-2' as DrawId, number: 2 });
    const third = draw({ id: 'd-3' as DrawId, number: 3 });
    const settled = match(['a', 'b'], ['c', 'd'], sets([6, 4], [6, 4]), { drawId: second.id });
    const manual = match(['a', 'b'], ['c', 'd'], sets([6, 4], [6, 4]));

    expect(pendingDraws([third, second, first], [settled, manual])).toEqual([first, third]);
  });
});

describe('nextDrawNumber', () => {
  it('follows the highest number, starting at 1', () => {
    expect(nextDrawNumber([])).toBe(1);
    expect(nextDrawNumber([draw({ number: 4 }), draw({ number: 2 })])).toBe(5);
  });
});

describe('splits and timesPlayed', () => {
  it('lists the three ways to split four players', () => {
    expect(splits(ids)).toEqual([
      pairing(['a', 'b'], ['c', 'd']),
      pairing(['a', 'c'], ['b', 'd']),
      pairing(['a', 'd'], ['b', 'c']),
    ]);
  });

  it('needs exactly four players', () => {
    expect(() => splits(ids.slice(0, 3))).toThrow(/exactly 4 players/);
  });

  it('matches a split in any order', () => {
    expect(sameSplit(pairing(['a', 'b'], ['c', 'd']), pairing(['d', 'c'], ['b', 'a']))).toBe(true);
    expect(sameSplit(pairing(['a', 'b'], ['c', 'd']), pairing(['a', 'c'], ['b', 'd']))).toBe(false);
  });

  it('counts matches with the same split', () => {
    const history = [played(['a', 'b'], ['c', 'd']), played(['d', 'c'], ['a', 'b'])];
    expect(timesPlayed(pairing(['a', 'b'], ['c', 'd']), history)).toBe(2);
    expect(timesPlayed(pairing(['a', 'c'], ['b', 'd']), history)).toBe(0);
  });
});

describe('rollPairing', () => {
  // ab|cd played 3 times, ac|bd once, ad|bc never.
  const history = [
    ...[1, 2, 3].map(() => played(['a', 'b'], ['c', 'd'])),
    played(['a', 'c'], ['b', 'd']),
  ];
  const noSwaps = [0.1, 0.1, 0.1];

  it('always takes the least-played split in «Menos repetidas», whatever the roll', () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(rollPairing(ids, history, 'leastPlayed', sequence(r, ...noSwaps))).toEqual(
        pairing(['a', 'd'], ['b', 'c']),
      );
    }
  });

  it('counts accepted draws still waiting for their acta, so they are not decreed again', () => {
    const settled = draw(pairing(['a', 'b'], ['c', 'd']));
    const waiting = draw(pairing(['a', 'd'], ['b', 'c']));
    const done = { ...played(['a', 'b'], ['c', 'd']), drawId: settled.id };
    const history = drawHistory([done], [settled, waiting]);
    expect(history).toHaveLength(2);
    // ab|cd played, ad|bc on its way: only ac|bd is left.
    expect(rollPairing(ids, history, 'leastPlayed', sequence(0.9, ...noSwaps))).toEqual(
      pairing(['a', 'c'], ['b', 'd']),
    );
  });

  it('lets the roll decide only between splits tied for fewest', () => {
    const tied = [played(['a', 'b'], ['c', 'd'])]; // ac|bd and ad|bc never played
    expect(leastPlayedSplits(splits(ids), tied)).toHaveLength(2);
    const roll = (r: number) => rollPairing(ids, tied, 'leastPlayed', sequence(r, ...noSwaps));
    expect(roll(0.1)).toEqual(pairing(['a', 'c'], ['b', 'd']));
    expect(roll(0.9)).toEqual(pairing(['a', 'd'], ['b', 'c']));
  });

  it('ignores history in «Al azar»', () => {
    const roll = (r: number) => rollPairing(ids, history, 'random', sequence(r, ...noSwaps));
    expect(roll(0.3)).toEqual(pairing(['a', 'b'], ['c', 'd']));
    expect(roll(0.34)).toEqual(pairing(['a', 'c'], ['b', 'd']));
  });

  it('randomises which pair is A and the order inside each pair', () => {
    expect(rollPairing(ids, [], 'random', sequence(0, 0.9, 0.9, 0.9))).toEqual(
      pairing(['d', 'c'], ['b', 'a']),
    );
  });
});

describe('extras', () => {
  const clauses = [clause('c-gold', 'Punto de oro'), clause('c-old', 'Retirada', false)];

  it('offers active clauses plus «no clause»', () => {
    expect(clauseOptions(clauses)).toEqual(['c-gold', null]);
  });

  it('gives the side choice to the pair that does not serve', () => {
    const p = pairing(['a', 'b'], ['c', 'd']);
    const extras = (server: string) => ({
      driveA: 'a' as PlayerId,
      driveB: 'c' as PlayerId,
      server: server as PlayerId,
      clauseId: null,
    });
    expect(sidePicker(extras('c'), p)).toBe('A');
    expect(sidePicker(extras('b'), p)).toBe('B');
  });
});

describe('rollDecree', () => {
  const base = { players: ids, history: [], clauses: [clause('c-gold')] };

  it('keeps the admin’s pairs and sides in «A dedo», rolling only server and clause', () => {
    const [a, b, c, d] = ids as [PlayerId, PlayerId, PlayerId, PlayerId];
    const lineup: Lineup = { driveA: d, backhandA: a, driveB: b, backhandB: c };
    const decree = rollDecree(
      { ...base, mode: 'manual', withExtras: true, manualLineup: lineup },
      sequence(0.6, 0.1),
    );
    expect(decree).toEqual({
      mode: 'manual',
      ...pairing(['d', 'a'], ['b', 'c']),
      extras: { driveA: 'd', driveB: 'b', server: 'b', clauseId: 'c-gold' },
    });
  });

  it('rolls no extras when they are switched off', () => {
    expect(rollDecree({ ...base, mode: 'random', withExtras: false }, sequence(0.5)).extras).toBe(
      null,
    );
  });

  it('refuses «A dedo» without chosen pairs', () => {
    expect(() => rollDecree({ ...base, mode: 'manual', withExtras: false }, sequence(0))).toThrow(
      /chosen pairs/,
    );
  });
});
