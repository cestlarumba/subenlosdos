/**
 * Padel scoring rules as pure functions (docs/spec.md §3). Each match has its own third-set
 * format; the numeric rules come in as a parameter (default: src/config/rules.ts).
 */
import { SCORING, type MatchFormat, type ScoringRules } from '@/config/rules';
import type { SetScore, Tiebreak } from './types';

export type Side = 'A' | 'B';

export type SetResult = { readonly valid: true; readonly winner: Side } | { readonly valid: false };

export type MatchResult =
  | {
      readonly status: 'won';
      readonly winner: Side;
      readonly setsA: number;
      readonly setsB: number;
    }
  | { readonly status: 'incomplete' }
  | { readonly status: 'invalid'; readonly reason: InvalidReason };

export type InvalidReason = 'no-sets' | 'invalid-set' | 'too-many-sets' | 'set-after-decided';

function tiebreakWinner({ pointsA, pointsB }: Tiebreak, target: number): Side | null {
  const high = Math.max(pointsA, pointsB);
  const low = Math.min(pointsA, pointsB);
  const valid = high >= target && high - low >= 2 && (high === target || high - low === 2);
  if (!valid) return null;
  return pointsA > pointsB ? 'A' : 'B';
}

function regularSet(set: SetScore, rules: ScoringRules): SetResult {
  const { gamesA, gamesB, tiebreak } = set;
  const winner: Side = gamesA > gamesB ? 'A' : 'B';
  const high = Math.max(gamesA, gamesB);
  const low = Math.min(gamesA, gamesB);
  const n = rules.gamesPerSet;

  const straight = high === n && low <= n - 2;
  const extended = high === n + 1 && low === n - 1;
  const tiebroken = high === n + 1 && low === n;

  if (tiebreak) {
    // A tie-break only exists in a 7–6 set, and its winner must be the set's winner.
    return tiebroken && tiebreakWinner(tiebreak, rules.tiebreakPoints) === winner
      ? { valid: true, winner }
      : { valid: false };
  }
  return straight || extended || tiebroken ? { valid: true, winner } : { valid: false };
}

function superTiebreakSet(set: SetScore, rules: ScoringRules): SetResult {
  const { gamesA, gamesB, tiebreak } = set;
  if (!tiebreak || gamesA + gamesB !== 1) return { valid: false };
  const winner = tiebreakWinner(tiebreak, rules.superTiebreakPoints);
  const setWinner: Side = gamesA === 1 ? 'A' : 'B';
  return winner === setWinner ? { valid: true, winner } : { valid: false };
}

/** True for the deciding set when the match plays it as a super tie-break. */
export function isSuperTiebreakSet(
  index: number,
  format: MatchFormat,
  rules: ScoringRules = SCORING,
): boolean {
  return format === 'superTiebreak' && index === rules.setsToWin * 2 - 2;
}

/** Validates one set. `index` is 0-based; the deciding set may use a different format. */
export function setResult(
  set: SetScore,
  index: number,
  format: MatchFormat,
  rules: ScoringRules = SCORING,
): SetResult {
  return isSuperTiebreakSet(index, format, rules)
    ? superTiebreakSet(set, rules)
    : regularSet(set, rules);
}

/** Derives the match outcome from its sets. The winner is never stored (docs/spec.md §2). */
export function matchResult(
  sets: readonly SetScore[],
  format: MatchFormat,
  rules: ScoringRules = SCORING,
): MatchResult {
  if (sets.length === 0) return { status: 'invalid', reason: 'no-sets' };
  if (sets.length > rules.setsToWin * 2 - 1) return { status: 'invalid', reason: 'too-many-sets' };

  let setsA = 0;
  let setsB = 0;
  for (const [index, set] of sets.entries()) {
    if (setsA === rules.setsToWin || setsB === rules.setsToWin) {
      return { status: 'invalid', reason: 'set-after-decided' };
    }
    const result = setResult(set, index, format, rules);
    if (!result.valid) return { status: 'invalid', reason: 'invalid-set' };
    if (result.winner === 'A') setsA += 1;
    else setsB += 1;
  }

  if (setsA === rules.setsToWin) return { status: 'won', winner: 'A', setsA, setsB };
  if (setsB === rules.setsToWin) return { status: 'won', winner: 'B', setsA, setsB };
  return { status: 'incomplete' };
}
