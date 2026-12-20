/** Shared reference data for the parser tests. */
import { parseClauses, parsePlaces } from './catalog';
import { parseDraws } from './draws';
import { parsePlayers } from './players';

export const players = parsePlayers(
  ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id, userId: null, role: 'member' })),
);
export const places = parsePlaces([{ id: 'pl-1', name: 'Club', active: true }]);
export const clauses = parseClauses([
  { id: 'c-gold', name: 'Punto de oro', active: true },
  { id: 'c-old', name: 'Retirada', active: false },
]);

export const validDraw = {
  id: 'd1',
  number: 1,
  mode: 'leastPlayed',
  teamA: ['a', 'b'],
  teamB: ['c', 'd'],
  extras: { driveA: 'a', driveB: 'd', server: 'c', clauseId: 'c-gold' },
  createdBy: 'a',
  createdAt: '2026-12-17T19:00:00Z',
};

export const draws = parseDraws([validDraw], { players, clauses });
