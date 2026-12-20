import { clause, match, place, player, sets, TEST_PLACE_ID } from '@/test/fixtures';
import type { ClauseId } from '@/domain/types';
import { labelsById } from '@/domain/labels';
import { toMatchView } from './matchView';

const names = {
  players: labelsById([
    player('a', 'Ana'),
    player('b', 'Bea'),
    player('c', 'Carla'),
    player('d', 'Dani'),
  ]),
  places: labelsById([place(TEST_PLACE_ID, 'Club Norte')]),
  clauses: labelsById([clause('c-gold', 'Punto de oro')]),
};

describe('toMatchView', () => {
  it('puts the winners first and marks set winners, even when team B won', () => {
    const view = toMatchView(
      match(['a', 'b'], ['c', 'd'], sets([6, 3], [3, 6], [5, 7]), {
        number: 6,
        playedAt: '2026-12-17T19:30',
        clauseId: 'c-gold' as ClauseId,
        note: 'Al límite.',
      }),
      names,
    );
    expect(view.title).toBe('ACTA Nº 6');
    expect(view.when).toBe('Jue 17 dic · 19:30');
    expect(view.place).toBe('Club Norte');
    expect(view.rows.map((r) => [r.names, r.won])).toEqual([
      ['Carla & Dani', true],
      ['Ana & Bea', false],
    ]);
    expect(view.rows[0].cells.map((c) => [c.games, c.wonSet])).toEqual([
      [3, false],
      [6, true],
      [7, true],
    ]);
    expect(view.clause).toBe('Punto de oro');
    expect(view.note).toBe('Al límite.');
    expect(view.spoken).toBe('Ganan Carla & Dani a Ana & Bea: 3–6, 6–3, 7–5.');
  });

  it('shows tie-break points on the side that lost the set, and says them', () => {
    const view = toMatchView(match(['a', 'b'], ['c', 'd'], sets([7, 6], [6, 4])), names);
    expect(view.rows[0].cells[0]?.tiebreakPoints).toBeNull();
    expect(view.rows[1].cells[0]?.tiebreakPoints).toBe(5);
    expect(view.spoken).toContain('7–6 (tie-break 7–5)');
  });

  it('shows a super tie-break decider by its points', () => {
    const view = toMatchView(
      match(
        ['a', 'b'],
        ['c', 'd'],
        [...sets([6, 4], [4, 6]), { gamesA: 0, gamesB: 1, tiebreak: { pointsA: 8, pointsB: 10 } }],
        { format: 'superTiebreak' },
      ),
      names,
    );
    expect(view.rows[0].cells[2]).toEqual({ games: 10, wonSet: true, tiebreakPoints: null });
    expect(view.rows[1].cells[2]).toEqual({ games: 8, wonSet: false, tiebreakPoints: null });
    expect(view.spoken).toContain('súper tie-break 10–8');
  });

  it('tolerates unknown players, places and clauses', () => {
    const view = toMatchView(
      match(['a', 'zz'], ['c', 'd'], sets([6, 0], [6, 0]), {
        placeId: place('pl-gone').id,
        clauseId: 'c-gone' as ClauseId,
      }),
      names,
    );
    expect(view.clause).toBeNull();
    expect(view.place).toBe('Pista desconocida');
    expect(view.rows[0].names).toBe('Ana & Socio desconocido');
  });
});
