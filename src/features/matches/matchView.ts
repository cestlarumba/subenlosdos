/**
 * Turns a stored match into what a card shows: winner row first, per-set cells with the set
 * winner marked, tie-break points on the set loser (standard notation), labels from copy and
 * from the admin-managed lists (places, clauses).
 */
import { copy } from '@/copy/es';
import { formatShortDate, formatTime } from '@/copy/format';
import { other, teamOf, winnerOf } from '@/domain/match';
import { isSuperTiebreakSet, type Side } from '@/domain/scoring';
import type { ClauseId, Match, PlaceId, PlayerId, SetScore } from '@/domain/types';

export interface ScoreCell {
  /** Games, or points for a super tie-break decider. */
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
  readonly when: string;
  readonly place: string;
  readonly rows: readonly [TeamRow, TeamRow];
  readonly clause: string | null;
  readonly note: string | null;
  readonly spoken: string;
}

export type Labels<Id extends string> = ReadonlyMap<Id, string>;

/** Names of everything a match refers to, by id. */
export interface MatchLabels {
  readonly players: Labels<PlayerId>;
  readonly places: Labels<PlaceId>;
  readonly clauses: Labels<ClauseId>;
}

export const labelsById = <Id extends string>(
  items: readonly { readonly id: Id; readonly name: string }[],
): Labels<Id> => new Map(items.map((i) => [i.id, i.name]));

function teamNames(match: Match, side: Side, players: Labels<PlayerId>): string {
  const [first, second] = teamOf(match, side).map(
    (id) => players.get(id) ?? copy.teams.unknownPlayer,
  );
  return copy.teams.pair(first ?? '', second ?? '');
}

const mine = (side: Side, a: number, b: number) => (side === 'A' ? a : b);

function cell(match: Match, set: SetScore, index: number, side: Side): ScoreCell {
  const { gamesA, gamesB, tiebreak } = set;
  const wonSet = mine(side, gamesA, gamesB) > mine(other(side), gamesA, gamesB);
  if (tiebreak && isSuperTiebreakSet(index, match.format)) {
    // A super tie-break is stored as 1–0; its points are the meaningful score.
    return {
      games: mine(side, tiebreak.pointsA, tiebreak.pointsB),
      wonSet,
      tiebreakPoints: null,
    };
  }
  const points = tiebreak && mine(side, tiebreak.pointsA, tiebreak.pointsB);
  return {
    games: mine(side, gamesA, gamesB),
    wonSet,
    tiebreakPoints: !wonSet && points !== null ? points : null,
  };
}

function row(match: Match, side: Side, players: Labels<PlayerId>, won: boolean): TeamRow {
  return {
    names: teamNames(match, side, players),
    won,
    cells: match.sets.map((set, i) => cell(match, set, i, side)),
  };
}

function spokenScore(match: Match, winner: Side): string {
  const forWinner = (a: number, b: number): [number, number] => [
    mine(winner, a, b),
    mine(other(winner), a, b),
  ];
  return match.sets
    .map(({ gamesA, gamesB, tiebreak }, i) => {
      if (tiebreak && isSuperTiebreakSet(i, match.format)) {
        return copy.matches.superTiebreak(...forWinner(tiebreak.pointsA, tiebreak.pointsB));
      }
      const text = copy.matches.spokenSet(...forWinner(gamesA, gamesB));
      return tiebreak
        ? `${text} (${copy.matches.tiebreak(...forWinner(tiebreak.pointsA, tiebreak.pointsB))})`
        : text;
    })
    .join(', ');
}

export function toMatchView(match: Match, labels: MatchLabels): MatchView {
  const winner = winnerOf(match);
  const top = row(match, winner, labels.players, true);
  const bottom = row(match, other(winner), labels.players, false);

  return {
    id: match.id,
    title: copy.matches.actaNumber(match.number),
    when: copy.matches.when(formatShortDate(match.playedAt), formatTime(match.playedAt)),
    place: labels.places.get(match.placeId) ?? copy.matches.unknownPlace,
    rows: [top, bottom],
    clause: match.clauseId ? (labels.clauses.get(match.clauseId) ?? null) : null,
    note: match.note,
    spoken: copy.matches.spokenResult(top.names, bottom.names, spokenScore(match, winner)),
  };
}
