import { labelsById } from '@/domain/labels';
import { SLOTS } from '@/domain/lineup';
import type { ClauseId, PlaceId, PlayerId, Team } from '@/domain/types';
import { draw, match, player } from '@/test/fixtures';
import {
  draftFromMatch,
  draftReducer,
  initialDraft,
  missingFields,
  pairingOf,
  toLocalDateTime,
  toNewMatch,
  toSetScores,
  verdictFor,
  type DraftAction,
  type MatchDraft,
} from './draft';

const names = labelsById([
  player('a', 'Ana'),
  player('b', 'Bea'),
  player('c', 'Carla'),
  player('d', 'Dani'),
]);
const start = initialDraft(new Date(2026, 11, 20, 19, 5));
const run = (...actions: DraftAction[]) => actions.reduce(draftReducer, start);
const games = (set: number, a: number, b: number): DraftAction[] => [
  { type: 'games', set, side: 'A', value: a },
  { type: 'games', set, side: 'B', value: b },
];
const verdict = (d: MatchDraft) => verdictFor(d, pairingOf(d), names);
/** Fills the four slots in order: A right, A backhand, B right, B backhand. */
const lineup = (...players: string[]): DraftAction[] =>
  SLOTS.slice(0, players.length).map((slot, i) => ({
    type: 'assign',
    slot,
    player: (players[i] ?? null) as PlayerId | null,
  }));

describe('initialDraft', () => {
  it('starts now, with two empty sets and the default format', () => {
    expect(start.playedAt).toBe('2026-12-20T19:05');
    expect(start.sets).toHaveLength(2);
    expect(start.format).toBe('full');
    expect(toLocalDateTime(new Date(2027, 0, 3, 9, 7))).toBe('2027-01-03T09:07');
  });
});

describe('teams', () => {
  it('builds the pairs from two picks', () => {
    const d = run(...lineup('a', 'c', 'b', 'd'));
    expect(pairingOf(d)).toEqual({ teamA: ['a', 'c'], teamB: ['b', 'd'] });
    expect(pairingOf(run(...lineup('a', 'c', 'b', 'd').slice(0, 3)))).toBeNull();
  });

  it('takes pairs and clause from a draw and locks them', () => {
    const decree = draw({
      teamA: ['b', 'd'] as unknown as Team,
      teamB: ['a', 'c'] as unknown as Team,
      extras: {
        driveA: 'b' as PlayerId,
        driveB: 'a' as PlayerId,
        server: 'a' as PlayerId,
        clauseId: 'c-gold' as ClauseId,
      },
    });
    const d = run({ type: 'useDraw', draw: decree }, ...lineup('a', 'b', 'c', 'd'));
    expect(d.drawId).toBe(decree.id);
    expect(d.clauseId).toBe('c-gold');
    expect(pairingOf(d)).toEqual({ teamA: ['b', 'd'], teamB: ['a', 'c'] });
    expect(run({ type: 'useDraw', draw: decree }).lineup.driveB).toBe('a');
    expect(draftReducer(d, { type: 'manual' }).drawId).toBeNull();
  });
});

describe('score entry', () => {
  it('clamps games to the set range and points to the super tie-break range', () => {
    expect(run(...games(0, 9, -2)).sets[0]).toMatchObject({ a: 7, b: 0 });
    const d = run(
      { type: 'format', format: 'superTiebreak' },
      { type: 'toggleThirdSet' },
      ...games(2, 12, 10),
    );
    expect(d.sets[2]).toMatchObject({ a: 12, b: 10 });
  });

  it('adds and removes the third set', () => {
    expect(run({ type: 'toggleThirdSet' }).sets).toHaveLength(3);
    expect(run({ type: 'toggleThirdSet' }, { type: 'toggleThirdSet' }).sets).toHaveLength(2);
  });

  it('resets the decider when the format changes', () => {
    const d = run({ type: 'toggleThirdSet' }, ...games(2, 6, 4), {
      type: 'format',
      format: 'superTiebreak',
    });
    expect(d.sets[2]).toMatchObject({ a: 0, b: 0 });
  });

  it('stores tie-break points only on a 7–6 set, and a super tie-break as 1–0', () => {
    const d = run(
      ...games(0, 7, 6),
      { type: 'tiebreak', set: 0, side: 'A', value: 7 },
      { type: 'tiebreak', set: 0, side: 'B', value: 4 },
      ...games(1, 6, 4),
      { type: 'tiebreak', set: 1, side: 'A', value: 7 },
      { type: 'tiebreak', set: 1, side: 'B', value: 4 },
    );
    expect(toSetScores(d.sets, 'full')).toEqual([
      { gamesA: 7, gamesB: 6, tiebreak: { pointsA: 7, pointsB: 4 } },
      { gamesA: 6, gamesB: 4, tiebreak: null },
    ]);
    expect(toSetScores([{ a: 8, b: 10, tiebreakA: null, tiebreakB: null }], 'full')).toEqual([
      { gamesA: 8, gamesB: 10, tiebreak: null },
    ]);
    const decider = { a: 8, b: 10, tiebreakA: null, tiebreakB: null };
    expect(toSetScores([decider, decider, decider], 'superTiebreak')[2]).toEqual({
      gamesA: 0,
      gamesB: 1,
      tiebreak: { pointsA: 8, pointsB: 10 },
    });
  });
});

describe('verdict', () => {
  const teams = lineup('a', 'b', 'c', 'd');

  it.each<[string, DraftAction[], string]>([
    ['untouched sets', [], 'Falta decidir'],
    ['an impossible set', [...games(0, 6, 5), ...games(1, 6, 4)], 'Algún set no cuadra'],
    ['one set each', [...games(0, 6, 4), ...games(1, 3, 6)], '1–1: toca tercer set'],
    ['a straight win', [...teams, ...games(0, 6, 4), ...games(1, 7, 5)], 'Ganan Ana & Bea 2–0'],
    [
      'a three-set win for B',
      [
        ...teams,
        ...games(0, 6, 4),
        ...games(1, 3, 6),
        { type: 'toggleThirdSet' },
        ...games(2, 4, 6),
      ],
      'Ganan Carla & Dani 2–1',
    ],
    [
      'a super tie-break decider',
      [
        ...teams,
        { type: 'format', format: 'superTiebreak' },
        ...games(0, 6, 4),
        ...games(1, 3, 6),
        { type: 'toggleThirdSet' },
        ...games(2, 10, 8),
      ],
      'Ganan Ana & Bea 2–1',
    ],
    [
      'a winner before teams are chosen',
      [...games(0, 6, 4), ...games(1, 6, 4)],
      'Ganan Pareja A 2–0',
    ],
  ])('%s → %s', (_label, actions, text) => {
    expect(verdict(run(...actions)).text).toBe(text);
  });
});

describe('missingFields', () => {
  it('lists what blocks saving, in form order', () => {
    expect(missingFields(start, null, verdict(start))).toEqual(['teams', 'place', 'score']);
    const ready = run(
      ...lineup('a', 'b', 'c', 'd'),
      { type: 'place', id: 'pl-1' as PlaceId },
      ...games(0, 6, 4),
      ...games(1, 6, 4),
    );
    expect(missingFields(ready, pairingOf(ready), verdict(ready))).toEqual([]);
  });
});

describe('draftFromMatch', () => {
  it('round-trips an acta through the form unchanged', () => {
    const tiebreak = { pointsA: 7, pointsB: 4 };
    const full = match(
      ['a', 'b'],
      ['c', 'd'],
      [
        { gamesA: 7, gamesB: 6, tiebreak },
        { gamesA: 3, gamesB: 6, tiebreak: null },
        { gamesA: 6, gamesB: 2, tiebreak: null },
      ],
      { note: 'Épico', clauseId: 'c-1' as ClauseId },
    );
    const superTb = match(
      ['a', 'c'],
      ['b', 'd'],
      [
        { gamesA: 6, gamesB: 4, tiebreak: null },
        { gamesA: 4, gamesB: 6, tiebreak: null },
        { gamesA: 0, gamesB: 1, tiebreak: { pointsA: 8, pointsB: 10 } },
      ],
      { format: 'superTiebreak', note: null },
    );

    for (const m of [full, superTb]) {
      const { playedAt, placeId, format, drawId, teamA, teamB, sets, clauseId, note } = m;
      const input = { playedAt, placeId, format, drawId, teamA, teamB, sets, clauseId, note };
      expect(toNewMatch(draftFromMatch(m))).toEqual(input);
    }
  });

  it('shows the super tie-break decider as points', () => {
    const m = match(
      ['a', 'c'],
      ['b', 'd'],
      [
        { gamesA: 6, gamesB: 4, tiebreak: null },
        { gamesA: 4, gamesB: 6, tiebreak: null },
        { gamesA: 0, gamesB: 1, tiebreak: { pointsA: 8, pointsB: 10 } },
      ],
      { format: 'superTiebreak' },
    );
    expect(draftFromMatch(m).sets[2]).toEqual({ a: 8, b: 10, tiebreakA: null, tiebreakB: null });
  });
});
