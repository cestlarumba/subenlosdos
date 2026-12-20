/**
 * El Sorteo (docs/spec.md §4): pure functions that decree pairs and extras. Randomness comes
 * in as a parameter so every outcome is reproducible in tests.
 */
import { DRAW, PLAYERS_PER_MATCH, type DrawMode } from '@/config/rules';
import { pick, shuffled, weightedPick, type Random } from './random';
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

/** How many recorded matches used this exact split. */
export const timesPlayed = (pairing: Pairing, matches: readonly Match[]): number =>
  matches.filter((m) => sameSplit(m, pairing)).length;

/** Weight of a split in «Menos repetidas»: 1 / (times played + 1). */
export const leastPlayedWeight = (played: number): number => 1 / (played + 1);

/** Picks a split for a random mode, then randomises pair order and order within pairs. */
export function rollPairing(
  players: readonly PlayerId[],
  matches: readonly Match[],
  mode: Exclude<DrawMode, 'manual'>,
  random: Random,
): Pairing {
  const options = splits(players);
  const weights = options.map((o) =>
    mode === 'leastPlayed' ? leastPlayedWeight(timesPlayed(o, matches)) : 1,
  );
  const chosen = weightedPick(options, weights, random);
  const [teamA, teamB] = shuffled([chosen.teamA, chosen.teamB], random);
  return { teamA: shuffled(teamA, random), teamB: shuffled(teamB, random) };
}

/** Clause options: the active clauses, plus «no clause» (null) when configured. */
export function clauseOptions(clauses: readonly Clause[]): (ClauseId | null)[] {
  const active: (ClauseId | null)[] = clauses.filter((c) => c.active).map((c) => c.id);
  return DRAW.noClauseOption || active.length === 0 ? [...active, null] : active;
}

export function rollExtras(
  { teamA, teamB }: Pairing,
  clauses: readonly Clause[],
  random: Random,
): DrawExtras {
  return {
    driveA: pick(teamA, random),
    driveB: pick(teamB, random),
    server: pick([...teamA, ...teamB], random),
    clauseId: pick(clauseOptions(clauses), random),
  };
}

/** Pairs from a hand-picked Pareja A, once two players are chosen; the rest are Pareja B. */
export function pairingFromChoice(players: readonly PlayerId[], chosen: readonly PlayerId[]) {
  if (chosen.length !== 2) return null;
  const rest = players.filter((id) => !chosen.includes(id));
  const pairing: Pairing = { teamA: chosen as unknown as Team, teamB: rest as unknown as Team };
  return pairing;
}

/** Toggles a player in a hand-picked Pareja A, keeping at most two (the newest two). */
export function toggleChoice(chosen: readonly PlayerId[], id: PlayerId): PlayerId[] {
  if (chosen.includes(id)) return chosen.filter((c) => c !== id);
  return [...chosen, id].slice(-2);
}

/** The pair that doesn't serve picks the side. */
export const sidePicker = (extras: DrawExtras, { teamA }: Pairing): 'A' | 'B' =>
  teamA.includes(extras.server) ? 'B' : 'A';

export interface DecreeInput {
  readonly players: readonly PlayerId[];
  readonly matches: readonly Match[];
  readonly clauses: readonly Clause[];
  readonly mode: DrawMode;
  readonly withExtras: boolean;
  /** Required for «A dedo»: the pairs the admin chose. */
  readonly manualPairing?: Pairing;
}

export function rollDecree(input: DecreeInput, random: Random): Decree {
  const { mode, manualPairing } = input;
  let pairing: Pairing;
  if (mode === 'manual') {
    if (!manualPairing) throw new Error('A dedo needs the chosen pairs');
    pairing = manualPairing;
  } else {
    pairing = rollPairing(input.players, input.matches, mode, random);
  }
  return {
    mode,
    ...pairing,
    extras: input.withExtras ? rollExtras(pairing, input.clauses, random) : null,
  };
}
