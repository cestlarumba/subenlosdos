/**
 * Statistics derived from the match list (docs/spec.md §5). Pure: same input, same output.
 */
import { SCORING, STANDINGS_ORDER, type StandingsKey } from '@/config/rules';
import { byNewest, gamesOf, other, setWinners, sideOf, winnerOf } from './match';
import type { Match, Player, PlayerId } from './types';

export interface Streak {
  readonly kind: 'win' | 'loss';
  readonly length: number;
}

export interface PlayerRecord {
  readonly player: Player;
  readonly played: number;
  readonly wins: number;
  readonly losses: number;
  /** 0–1; 0 when nothing played. */
  readonly winRate: number;
  readonly setsWon: number;
  readonly setsLost: number;
  readonly gamesWon: number;
  readonly gamesLost: number;
  readonly gamesDiff: number;
  readonly setsDiff: number;
  /** Current run of results, most recent first; null when nothing played. */
  readonly streak: Streak | null;
  /** Matches that went to a deciding (third) set, and how many of those this player won. */
  readonly decidersPlayed: number;
  readonly decidersWon: number;
}

export interface StandingsRow extends PlayerRecord {
  readonly position: number;
}

export interface DuoRecord {
  readonly players: readonly [Player, Player];
  readonly played: number;
  readonly wins: number;
  readonly losses: number;
  readonly winRate: number;
}

const rate = (wins: number, played: number) => (played === 0 ? 0 : wins / played);

function streakFrom(results: readonly boolean[]): Streak | null {
  const [first] = results;
  if (first === undefined) return null;
  let length = 0;
  while (length < results.length && results[length] === first) length += 1;
  return { kind: first ? 'win' : 'loss', length };
}

export function playerRecord(player: Player, matches: readonly Match[]): PlayerRecord {
  const mine = matches.filter((m) => sideOf(m, player.id) !== null).sort(byNewest);
  let setsWon = 0;
  let setsLost = 0;
  let gamesWon = 0;
  let gamesLost = 0;
  let decidersPlayed = 0;
  let decidersWon = 0;
  const results: boolean[] = [];
  const decider = SCORING.setsToWin * 2 - 1;

  for (const match of mine) {
    const side = sideOf(match, player.id);
    if (side === null) continue;
    const won = winnerOf(match) === side;
    results.push(won);
    if (match.sets.length === decider) {
      decidersPlayed += 1;
      if (won) decidersWon += 1;
    }
    for (const winner of setWinners(match)) {
      if (winner === side) setsWon += 1;
      else if (winner === other(side)) setsLost += 1;
    }
    gamesWon += gamesOf(match, side);
    gamesLost += gamesOf(match, other(side));
  }

  const wins = results.filter(Boolean).length;
  return {
    player,
    played: mine.length,
    wins,
    losses: mine.length - wins,
    winRate: rate(wins, mine.length),
    setsWon,
    setsLost,
    gamesWon,
    gamesLost,
    gamesDiff: gamesWon - gamesLost,
    setsDiff: setsWon - setsLost,
    streak: streakFrom(results),
    decidersPlayed,
    decidersWon,
  };
}

const comparators: Record<StandingsKey, (a: PlayerRecord, b: PlayerRecord) => number> = {
  winRate: (a, b) => b.winRate - a.winRate,
  wins: (a, b) => b.wins - a.wins,
  gamesDiff: (a, b) => b.gamesDiff - a.gamesDiff,
  setsDiff: (a, b) => b.setsDiff - a.setsDiff,
  name: (a, b) => a.player.name.localeCompare(b.player.name, 'es'),
};

export function standings(
  players: readonly Player[],
  matches: readonly Match[],
  order: readonly StandingsKey[] = STANDINGS_ORDER,
): StandingsRow[] {
  const compare = (a: PlayerRecord, b: PlayerRecord) => {
    for (const key of order) {
      const diff = comparators[key](a, b);
      if (diff !== 0) return diff;
    }
    return 0;
  };
  return players
    .map((p) => playerRecord(p, matches))
    .sort(compare)
    .map((record, i) => ({ ...record, position: i + 1 }));
}

/** Every possible pair of players with their record together, best first. */
export function duoRecords(players: readonly Player[], matches: readonly Match[]): DuoRecord[] {
  const duos: DuoRecord[] = [];
  players.forEach((first, i) => {
    for (const second of players.slice(i + 1)) {
      const together = matches.filter((m) => {
        const side = sideOf(m, first.id);
        return side !== null && side === sideOf(m, second.id);
      });
      const wins = together.filter((m) => winnerOf(m) === sideOf(m, first.id)).length;
      duos.push({
        players: [first, second],
        played: together.length,
        wins,
        losses: together.length - wins,
        winRate: rate(wins, together.length),
      });
    }
  });
  return duos.sort((a, b) => b.winRate - a.winRate || b.played - a.played);
}

/** Win/loss count for one player over a match list (e.g. the Actas filter summary). */
export function recordFor(player: PlayerId, matches: readonly Match[]) {
  const played = matches.filter((m) => sideOf(m, player) !== null);
  const wins = played.filter((m) => winnerOf(m) === sideOf(m, player)).length;
  return { played: played.length, wins, losses: played.length - wins };
}
