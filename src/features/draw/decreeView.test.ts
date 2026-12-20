import { copy } from '@/copy/es';
import type { Decree } from '@/domain/draw';
import { labelsById } from '@/domain/labels';
import type { ClauseId, PlayerId, Team } from '@/domain/types';
import { clause, match, player, sets } from '@/test/fixtures';
import { toDecreeView } from './decreeView';

const team = (x: string, y: string) => [x, y] as unknown as Team;
const context = {
  number: 4,
  date: new Date(2026, 11, 20),
  matches: [match(['b', 'a'], ['d', 'c'], sets([6, 4], [6, 4]))],
  players: labelsById([
    player('a', 'Ana'),
    player('b', 'Bea'),
    player('c', 'Carla'),
    player('d', 'Dani'),
  ]),
  clauses: labelsById([clause('c-gold', 'Punto de oro')]),
};
const extras = {
  driveA: 'b' as PlayerId,
  driveB: 'c' as PlayerId,
  server: 'a' as PlayerId,
  clauseId: 'c-gold' as ClauseId,
};
const decree: Decree = {
  mode: 'leastPlayed',
  teamA: team('a', 'b'),
  teamB: team('c', 'd'),
  extras,
};

describe('toDecreeView', () => {
  it('lists the right-side player first and fills in the extras', () => {
    const view = toDecreeView(decree, context);
    expect(view.title).toBe('DECRETO Nº 4');
    expect(view.date).toBe('20 · XII · 2026');
    expect(view.pairs[0]).toEqual({
      label: 'Pareja A',
      players: [
        { name: 'Bea', side: 'derecha' },
        { name: 'Ana', side: 'revés' },
      ],
    });
    expect(view.extras).toEqual({ server: 'Ana', sidePick: 'Pareja B', clause: 'Punto de oro' });
    expect(view.timesPlayed).toBe('1 vez');
    expect(view.modeNote).toBe(copy.draw.modeNotes.leastPlayed);
  });

  it('says «Sin cláusula» when the decree has none', () => {
    const view = toDecreeView({ ...decree, extras: { ...extras, clauseId: null } }, context);
    expect(view.extras?.clause).toBe('Sin cláusula');
  });

  it('shows pairs without sides or extras when extras are off', () => {
    const view = toDecreeView({ ...decree, mode: 'manual', extras: null }, context);
    expect(view.pairs[1].players).toEqual([
      { name: 'Carla', side: null },
      { name: 'Dani', side: null },
    ]);
    expect(view.extras).toBeNull();
    expect(view.modeNote).toBe('A dedo, como en los viejos tiempos.');
  });
});
