import { match, player, sets } from '@/test/fixtures';
import { namesById, toMatchView } from './matchView';

const names = namesById([
  player('a', 'Ana'),
  player('b', 'Bea'),
  player('c', 'Carla'),
  player('d', 'Dani'),
]);

describe('toMatchView', () => {
  it('puts the winners first and marks set winners, even when team B won', () => {
    const view = toMatchView(
      match(['a', 'b'], ['c', 'd'], sets([6, 3], [3, 6], [5, 7]), {
        number: 6,
        playedAt: '2026-12-17',
        clause: 'golden-point',
        note: 'Al límite.',
      }),
      names,
    );
    expect(view.title).toBe('ACTA Nº 6');
    expect(view.date).toBe('Jue 17 dic');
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

  it('hides the "no clause" clause and tolerates unknown players', () => {
    const view = toMatchView(
      match(['a', 'zz'], ['c', 'd'], sets([6, 0], [6, 0]), { clause: 'none' }),
      names,
    );
    expect(view.clause).toBeNull();
    expect(view.rows[0].names).toBe('Ana & Socio desconocido');
  });
});
