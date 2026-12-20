/**
 * Turns a stored match into what a card shows: winner row first, per-set cells with the set
 * winner marked, tie-break points on the set loser (standard notation), labels from copy.
 */
import { copy } from '@/copy/es';
import { formatShortDate } from '@/copy/format';
import { other, teamOf, winnerOf } from '@/domain/match';
import type { Side } from '@/domain/scoring';
import type { Match, Player, PlayerId } from '@/domain/types';

export interface ScoreCell {
  readonly games: number;
  readonly wonSet: boolean;
  /** Tie-break points of this side, shown only on the side that lost the set. */
  readonly tiebreakPoints: number | null;
}

export interface TeamRow {
  readonly names: string;
  readonly won: boolean;
  readonly cells: readonly ScoreCell[];
}

export interface MatchView {
  readonly id: string;
  readonly title: string;
  readonly date: string;
  readonly rows: readonly [TeamRow, TeamRow];
  readonly clause: string | null;
  readonly note: string | null;
  readonly spoken: string;
}

export type PlayerNames = ReadonlyMap<PlayerId, string>;

export const namesById = (players: readonly Player[]): PlayerNames =>
  new Map(players.map((p) => [p.id, p.name]));

function teamNames(match: Match, side: Side, names: PlayerNames): string {
  const [first, second] = teamOf(match, side).map(
    (id) => names.get(id) ?? copy.teams.unknownPlayer,
  );
  return copy.teams.pair(first ?? '', second ?? '');
}

function row(match: Match, side: Side, names: PlayerNames, won: boolean): TeamRow {
  return {
    names: teamNames(match, side, names),
    won,
    cells: match.sets.map((set) => {
      const mine = side === 'A' ? set.gamesA : set.gamesB;
      const theirs = side === 'A' ? set.gamesB : set.gamesA;
      const wonSet = mine > theirs;
      const points = set.tiebreak && (side === 'A' ? set.tiebreak.pointsA : set.tiebreak.pointsB);
      return { games: mine, wonSet, tiebreakPoints: !wonSet && points !== null ? points : null };
    }),
  };
}

export function toMatchView(match: Match, names: PlayerNames): MatchView {
  const winner = winnerOf(match);
  const top = row(match, winner, names, true);
  const bottom = row(match, other(winner), names, false);
  const forWinner = (a: number, b: number): [number, number] => (winner === 'A' ? [a, b] : [b, a]);
  const score = match.sets
    .map(({ gamesA, gamesB, tiebreak }) => {
      const text = copy.matches.spokenSet(...forWinner(gamesA, gamesB));
      return tiebreak
        ? `${text} (${copy.matches.tiebreak(...forWinner(tiebreak.pointsA, tiebreak.pointsB))})`
        : text;
    })
    .join(', ');

  return {
    id: match.id,
    title: copy.matches.actaNumber(match.number),
    date: formatShortDate(match.playedAt),
    rows: [top, bottom],
    clause: match.clause && match.clause !== 'none' ? copy.clauses[match.clause] : null,
    note: match.note,
    spoken: copy.matches.spokenResult(top.names, bottom.names, score),
  };
}
