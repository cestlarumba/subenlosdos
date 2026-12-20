/**
 * A hand-picked lineup: who plays where (docs/spec.md §4, «A dedo» and Levantar acta).
 * Four named slots instead of "pick two, the rest are B", so both pairs and sides are explicit
 * and a mis-tap is fixed by choosing again.
 */
import type { Pairing } from './draw';
import type { Draw, PlayerId, Team } from './types';

export const SLOTS = ['driveA', 'backhandA', 'driveB', 'backhandB'] as const;
export type Slot = (typeof SLOTS)[number];

export type Lineup = Readonly<Record<Slot, PlayerId | null>>;

export const EMPTY_LINEUP: Lineup = {
  driveA: null,
  backhandA: null,
  driveB: null,
  backhandB: null,
};

/** Puts a player in a slot. If they were already elsewhere, the two slots swap. */
export function assignSlot(lineup: Lineup, slot: Slot, player: PlayerId | null): Lineup {
  const from = player === null ? undefined : SLOTS.find((s) => s !== slot && lineup[s] === player);
  const next = { ...lineup, [slot]: player };
  return from ? { ...next, [from]: lineup[slot] } : next;
}

export const isComplete = (lineup: Lineup): boolean => SLOTS.every((s) => lineup[s] !== null);

/** Both pairs, right-side player first, once every slot is filled. */
export function lineupPairing(lineup: Lineup): Pairing | null {
  const { driveA, backhandA, driveB, backhandB } = lineup;
  if (!driveA || !backhandA || !driveB || !backhandB) return null;
  const teamA: Team = [driveA, backhandA];
  const teamB: Team = [driveB, backhandB];
  return { teamA, teamB };
}

/** A draw's pairs as a lineup, using its decreed sides when it has them. */
export function lineupFromDraw({ teamA, teamB, extras }: Draw): Lineup {
  const order = (team: Team, drive: PlayerId | undefined): Team =>
    drive === team[1] ? [team[1], team[0]] : team;
  const [driveA, backhandA] = order(teamA, extras?.driveA);
  const [driveB, backhandB] = order(teamB, extras?.driveB);
  return { driveA, backhandA, driveB, backhandB };
}
