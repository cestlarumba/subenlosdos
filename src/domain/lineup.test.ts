import { draw } from '@/test/fixtures';
import type { PlayerId, Team } from './types';
import {
  assignSlot,
  EMPTY_LINEUP,
  isComplete,
  lineupFromDraw,
  lineupPairing,
  type Lineup,
} from './lineup';

const [a, b, c, d] = ['a', 'b', 'c', 'd'] as PlayerId[] as [PlayerId, PlayerId, PlayerId, PlayerId];
const full: Lineup = { driveA: a, backhandA: b, driveB: c, backhandB: d };

describe('assignSlot', () => {
  it('fills an empty slot', () => {
    expect(assignSlot(EMPTY_LINEUP, 'driveB', c)).toEqual({ ...EMPTY_LINEUP, driveB: c });
  });

  it('swaps when the player already sits elsewhere', () => {
    expect(assignSlot(full, 'driveA', d)).toEqual({
      driveA: d,
      backhandA: b,
      driveB: c,
      backhandB: a,
    });
  });

  it('moves a player into an empty slot, leaving their old one empty', () => {
    const partial = { ...EMPTY_LINEUP, driveA: a };
    expect(assignSlot(partial, 'driveB', a)).toEqual({ ...EMPTY_LINEUP, driveB: a });
  });

  it('clears a slot', () => {
    expect(assignSlot(full, 'backhandB', null)).toEqual({ ...full, backhandB: null });
  });
});

describe('lineupPairing', () => {
  it('needs every slot filled', () => {
    expect(isComplete(full)).toBe(true);
    expect(lineupPairing({ ...full, driveB: null })).toBeNull();
    expect(lineupPairing(full)).toEqual({ teamA: [a, b], teamB: [c, d] });
  });
});

describe('lineupFromDraw', () => {
  const decree = draw({
    teamA: [a, b] as unknown as Team,
    teamB: [c, d] as unknown as Team,
  });

  it('puts each pair’s decreed right-side player first', () => {
    const withSides = { ...decree, extras: { driveA: b, driveB: c, server: a, clauseId: null } };
    expect(lineupFromDraw(withSides)).toEqual({ driveA: b, backhandA: a, driveB: c, backhandB: d });
  });

  it('keeps the draw order without extras', () => {
    expect(lineupFromDraw(decree)).toEqual(full);
  });
});
