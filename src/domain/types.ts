/**
 * Core domain types (docs/spec.md §2). Pure data: no React, no storage concerns.
 * IDs are branded so a PlayerId can't be passed where a MatchId is expected.
 */
import type { ClauseId } from '@/config/rules';

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type PlayerId = Brand<string, 'PlayerId'>;
export type MatchId = Brand<string, 'MatchId'>;
export type UserId = Brand<string, 'UserId'>;

export interface Player {
  readonly id: PlayerId;
  readonly name: string;
  readonly userId: UserId | null;
}

/** A pair always has exactly two players. */
export type Team = readonly [PlayerId, PlayerId];

export interface Tiebreak {
  readonly pointsA: number;
  readonly pointsB: number;
}

export interface SetScore {
  readonly gamesA: number;
  readonly gamesB: number;
  readonly tiebreak: Tiebreak | null;
}

export interface Match {
  readonly id: MatchId;
  /** Acta number, sequential. */
  readonly number: number;
  /** ISO date (YYYY-MM-DD). */
  readonly playedAt: string;
  readonly teamA: Team;
  readonly teamB: Team;
  readonly sets: readonly SetScore[];
  readonly clause: ClauseId | null;
  readonly note: string | null;
  readonly createdBy: PlayerId;
  /** ISO timestamp. */
  readonly createdAt: string;
}

export const ROLES = ['admin', 'member'] as const;
export type Role = (typeof ROLES)[number];
