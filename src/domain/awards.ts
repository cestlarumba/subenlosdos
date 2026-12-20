/**
 * «Distinciones del club» (docs/spec.md §4): each award is derived from the match list and
 * omitted when the data doesn't support it yet. Thresholds live in config.
 */
import { AWARD_THRESHOLDS } from '@/config/rules';
import { duoRecords, playerRecord, type DuoRecord, type PlayerRecord } from './stats';
import type { Match, Player } from './types';

export type Award =
  | { readonly id: 'best-duo'; readonly duo: DuoRecord }
  | { readonly id: 'decider-king'; readonly record: PlayerRecord }
  | { readonly id: 'worst-duo'; readonly duo: DuoRecord }
  | { readonly id: 'losing-streak'; readonly record: PlayerRecord; readonly length: number };

type Thresholds = { readonly [K in keyof typeof AWARD_THRESHOLDS]: number };

const byName = (a: PlayerRecord, b: PlayerRecord) =>
  a.player.name.localeCompare(b.player.name, 'es');

/** Awards in display order: the two honours first, then the two shames. */
export function computeAwards(
  players: readonly Player[],
  matches: readonly Match[],
  limits: Thresholds = AWARD_THRESHOLDS,
): Award[] {
  const duos = duoRecords(players, matches);
  const records = players.map((p) => playerRecord(p, matches));
  const awards: Award[] = [];

  // duoRecords is sorted best first (win rate, then matches played).
  const best = duos.find((d) => d.played >= limits.bestDuoMinPlayed && d.wins > 0);
  if (best) awards.push({ id: 'best-duo', duo: best });

  const king = records
    .filter((r) => r.decidersWon >= limits.deciderKingMinWon)
    .sort(
      (a, b) =>
        b.decidersWon - a.decidersWon || a.decidersPlayed - b.decidersPlayed || byName(a, b),
    )[0];
  if (king) awards.push({ id: 'decider-king', record: king });

  const worst = duos
    // Never shame a pair whose record is as good as the celebrated one.
    .filter(
      (d) =>
        d.played >= limits.worstDuoMinPlayed &&
        d.losses > 0 &&
        d !== best &&
        (!best || d.winRate < best.winRate),
    )
    .sort((a, b) => a.winRate - b.winRate || b.losses - a.losses)[0];
  if (worst) awards.push({ id: 'worst-duo', duo: worst });

  const loser = records
    .flatMap((r) =>
      r.streak?.kind === 'loss' && r.streak.length >= limits.losingStreakMin
        ? [{ record: r, length: r.streak.length }]
        : [],
    )
    .sort((a, b) => b.length - a.length || byName(a.record, b.record))[0];
  if (loser) awards.push({ id: 'losing-streak', ...loser });

  return awards;
}
