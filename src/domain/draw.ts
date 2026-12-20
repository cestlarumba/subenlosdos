/**
 * El Sorteo (docs/spec.md §4): pure functions that decree pairs and extras. Randomness comes
 * in as a parameter so every outcome is reproducible in tests.
 */
import { DRAW, PLAYERS_PER_MATCH, type DrawMode } from '@/config/rules';
import { lineupPairing, type Lineup } from './lineup';
import { pick, shuffled, type Random } from './random';
import type { Clause, ClauseId, Draw, DrawExtras, Match, PlayerId, Team } from './types';

/** Draws whose result hasn't been recorded yet, oldest first. */
export function pendingDraws(draws: readonly Draw[], matches: readonly Match[]): Draw[] {
  const settled = new Set(matches.map((m) => m.drawId));
  return draws.filter((d) => !settled.has(d.id)).sort((a, b) => a.number - b.number);
}

/** Number the next accepted draw will get. */
export const nextDrawNumber = (draws: readonly Draw[]): number =>
  Math.max(0, ...draws.map((d) => d.number)) + 1;

/** Two pairs facing each other. */
export interface Pairing {
  readonly teamA: Team;
  readonly teamB: Team;
}

/** What El Sorteo shows before it's accepted (and saved as a Draw). */
export interface Decree extends Pairing {
  readonly mode: DrawMode;
  readonly extras: DrawExtras | null;
}

const samePair = (a: Team, b: Team) => a.every((id) => b.includes(id));

/** True when two pairings put the same people together, in any order. */
export function sameSplit(a: Pairing, b: Pairing): boolean {
  return (
    (samePair(a.teamA, b.teamA) && samePair(a.teamB, b.teamB)) ||
    (samePair(a.teamA, b.teamB) && samePair(a.teamB, b.teamA))
  );
}

/** The three ways to split four players into two pairs. */
export function splits(players: readonly PlayerId[]): Pairing[] {
  const [first, ...rest] = players;
  if (first === undefined || rest.length !== PLAYERS_PER_MATCH - 1) {
    throw new Error(`A draw needs exactly ${String(PLAYERS_PER_MATCH)} players`);
  }
  return rest.map((partner) => {
    const [x, y] = rest.filter((id) => id !== partner) as [PlayerId, PlayerId];
    return { teamA: [first, partner], teamB: [x, y] };
  });
}

/** How many of these matches (or draws) used this exact split. */
export const timesPlayed = (pairing: Pairing, history: readonly Pairing[]): number =>
  history.filter((m) => sameSplit(m, pairing)).length;

/**
 * What «Menos repetidas» counts: played matches plus accepted draws still waiting for their
 * acta, so a decree already on the way isn't decreed again.
 */
export const drawHistory = (matches: readonly Match[], draws: readonly Draw[]): Pairing[] => [
  ...matches,
  ...pendingDraws(draws, matches),
];

/** The splits used the fewest times («Menos repetidas» picks among these only). */
export function leastPlayedSplits(options: readonly Pairing[], history: readonly Pairing[]) {
  const counts = options.map((o) => timesPlayed(o, history));
  const fewest = Math.min(...counts);
  return options.filter((_, i) => counts[i] === fewest);
}

/** Picks a split for a random mode, then randomises pair order and order within pairs. */
export function rollPairing(
  players: readonly PlayerId[],
  history: readonly Pairing[],
  mode: Exclude<DrawMode, 'manual'>,
  random: Random,
): Pairing {
  const options = splits(players);
  // «Menos repetidas» always takes the least-played split; the bombo only breaks ties.
  const candidates = mode === 'leastPlayed' ? leastPlayedSplits(options, history) : options;
  const chosen = pick(candidates, random);
  const [teamA, teamB] = shuffled([chosen.teamA, chosen.teamB], random);
  return { teamA: shuffled(teamA, random), teamB: shuffled(teamB, random) };
}

/** Clause options: the active clauses, plus «no clause» (null) when configured. */
export function clauseOptions(clauses: readonly Clause[]): (ClauseId | null)[] {
  const active: (ClauseId | null)[] = clauses.filter((c) => c.active).map((c) => c.id);
  return DRAW.noClauseOption || active.length === 0 ? [...active, null] : active;
}

/** Rolls the extras. Sides chosen by hand («A dedo») are kept; only the rest is random. */
export function rollExtras(
  { teamA, teamB }: Pairing,
  clauses: readonly Clause[],
  random: Random,
  sides?: Pick<DrawExtras, 'driveA' | 'driveB'>,
): DrawExtras {
  return {
    driveA: sides?.driveA ?? pick(teamA, random),
    driveB: sides?.driveB ?? pick(teamB, random),
    server: pick([...teamA, ...teamB], random),
    clauseId: pick(clauseOptions(clauses), random),
  };
}

/** The pair that doesn't serve picks the side. */
export const sidePicker = (extras: DrawExtras, { teamA }: Pairing): 'A' | 'B' =>
  teamA.includes(extras.server) ? 'B' : 'A';

export interface DecreeInput {
  readonly players: readonly PlayerId[];
  /** See `drawHistory`: matches plus pending draws. */
  readonly history: readonly Pairing[];
  readonly clauses: readonly Clause[];
  readonly mode: DrawMode;
  readonly withExtras: boolean;
  /** Required for «A dedo»: who the admin put where (pairs and sides). */
  readonly manualLineup?: Lineup;
}

export function rollDecree(input: DecreeInput, random: Random): Decree {
  const { mode, withExtras, clauses } = input;
  if (mode === 'manual') {
    const pairing = input.manualLineup && lineupPairing(input.manualLineup);
    if (!pairing) throw new Error('A dedo needs the chosen pairs');
    // Lineups list the right-side player first.
    const sides = { driveA: pairing.teamA[0], driveB: pairing.teamB[0] };
    return {
      mode,
      ...pairing,
      extras: withExtras ? rollExtras(pairing, clauses, random, sides) : null,
    };
  }
  const pairing = rollPairing(input.players, input.history, mode, random);
  return { mode, ...pairing, extras: withExtras ? rollExtras(pairing, clauses, random) : null };
}
