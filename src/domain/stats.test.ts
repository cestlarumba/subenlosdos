import { SCORING } from '@/config/rules';
import { match, player, sets } from '@/test/fixtures';
import { gamesOf } from './match';
import { duoRecords, playerRecord, recordFor, standings } from './stats';
import type { PlayerId } from './types';

const [a, b, c, d] = [
  player('a', 'Ana'),
  player('b', 'Bea'),
  player('c', 'Carla'),
  player('d', 'Dani'),
];
const players = [a, b, c, d];

// a+b beat c+d twice, then c+d win the newest one in three sets.
const history = [
  match(['a', 'b'], ['c', 'd'], sets([6, 4], [6, 4]), { playedAt: '2026-12-01' }),
  match(['a', 'b'], ['c', 'd'], sets([7, 6], [6, 2]), { playedAt: '2026-12-02' }),
  match(['a', 'c'], ['b', 'd'], sets([6, 3], [3, 6], [5, 7]), { playedAt: '2026-12-03' }),
];

describe('playerRecord', () => {
  it('counts matches, sets, games and the current streak (newest first)', () => {
    expect(playerRecord(a, history)).toMatchObject({
      played: 3,
      wins: 2,
      losses: 1,
      setsWon: 5,
      setsLost: 2,
      gamesWon: 6 + 6 + 7 + 6 + 6 + 3 + 5,
      gamesLost: 4 + 4 + 6 + 2 + 3 + 6 + 7,
      streak: { kind: 'loss', length: 1 },
    });
    expect(playerRecord(b, history).streak).toEqual({ kind: 'win', length: 3 });
  });

  it('handles a player with no matches', () => {
    expect(playerRecord(player('z'), history)).toMatchObject({
      played: 0,
      winRate: 0,
      streak: null,
    });
  });
});

describe('standings', () => {
  it('orders by win rate and numbers the positions', () => {
    // Bea 3/3, Ana 2/3, Dani 1/3, Carla 0/3.
    expect(standings(players, history).map((r) => [r.position, r.player.name])).toEqual([
      [1, 'Bea'],
      [2, 'Ana'],
      [3, 'Dani'],
      [4, 'Carla'],
    ]);
  });

  it('breaks a win-rate and wins tie on games difference', () => {
    // Bea and Carla both go 1/2; Bea's win was a 6–0 6–0, Carla's loss was.
    const tied = [
      match(['a', 'b'], ['c', 'd'], sets([6, 0], [6, 0])),
      match(['a', 'c'], ['b', 'd'], sets([6, 4], [6, 4])),
    ];
    expect(standings(players, tied).map((r) => r.player.name)).toEqual([
      'Ana',
      'Bea',
      'Carla',
      'Dani',
    ]);
    expect(standings([c, b], tied).map((r) => r.player.name)).toEqual(['Bea', 'Carla']);
  });

  it('falls back to name order when everything else is equal', () => {
    expect(standings([d, b, c, a], []).map((r) => r.player.name)).toEqual([
      'Ana',
      'Bea',
      'Carla',
      'Dani',
    ]);
  });

  it('accepts a custom order of criteria (from config)', () => {
    expect(standings(players, history, ['name']).map((r) => r.player.name)).toEqual([
      'Ana',
      'Bea',
      'Carla',
      'Dani',
    ]);
  });
});

describe('duoRecords', () => {
  it('lists all six pairs, best record first, untried pairs last', () => {
    const rows = duoRecords(players, history).map((r) => [
      r.players.map((p) => p.name).join('+'),
      r.wins,
      r.played,
    ]);
    expect(rows).toEqual([
      ['Ana+Bea', 2, 2],
      ['Bea+Dani', 1, 1],
      ['Carla+Dani', 0, 2],
      ['Ana+Carla', 0, 1],
      ['Ana+Dani', 0, 0],
      ['Bea+Carla', 0, 0],
    ]);
  });
});

describe('recordFor', () => {
  it('counts one player over any match list', () => {
    expect(recordFor('d' as PlayerId, history)).toEqual({ played: 3, wins: 1, losses: 2 });
  });
});

describe('super tie-break decider', () => {
  it('counts as a set but not as games', () => {
    const m = match(
      ['a', 'b'],
      ['c', 'd'],
      [...sets([6, 4], [4, 6]), { gamesA: 1, gamesB: 0, tiebreak: { pointsA: 10, pointsB: 8 } }],
    );
    const rules = { ...SCORING, thirdSet: 'superTiebreak' as const };
    expect(gamesOf(m, 'A', rules)).toBe(10);
    expect(gamesOf(m, 'B', rules)).toBe(10);
  });
});
