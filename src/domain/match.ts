/** Helpers for reading a single match. Matches in the app are validated, so they have a winner. */
import { matchResult, setResult, type Side } from './scoring';
import type { Match, PlayerId, Team } from './types';

export function teamOf(match: Match, side: Side): Team {
  return side === 'A' ? match.teamA : match.teamB;
}

export function sideOf(match: Match, player: PlayerId): Side | null {
  if (match.teamA.includes(player)) return 'A';
  if (match.teamB.includes(player)) return 'B';
  return null;
}

export function involves(match: Match, player: PlayerId): boolean {
  return sideOf(match, player) !== null;
}

export function other(side: Side): Side {
  return side === 'A' ? 'B' : 'A';
}

/** The winning side. Throws on an unfinished match: those never pass the data boundary. */
export function winnerOf(match: Match): Side {
  const result = matchResult(match.sets);
  if (result.status !== 'won') throw new Error(`Match ${match.id} has no winner`);
  return result.winner;
}

/** Winner of each set, in order (null for an invalid set; can't happen for stored matches). */
export function setWinners(match: Match): (Side | null)[] {
  return match.sets.map((set, i) => {
    const result = setResult(set, i);
    return result.valid ? result.winner : null;
  });
}

export function gamesOf(match: Match, side: Side): number {
  return match.sets.reduce((sum, s) => sum + (side === 'A' ? s.gamesA : s.gamesB), 0);
}

/** Newest first: by date, then by acta number. */
export function byNewest(a: Match, b: Match): number {
  return b.playedAt.localeCompare(a.playedAt) || b.number - a.number;
}
