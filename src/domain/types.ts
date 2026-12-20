/**
 * Core domain types (docs/spec.md §2). Pure data: no React, no storage concerns.
 * IDs are branded so a PlayerId can't be passed where a MatchId is expected.
 */
import type { DrawMode, MatchFormat } from '@/config/rules';

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type PlayerId = Brand<string, 'PlayerId'>;
export type MatchId = Brand<string, 'MatchId'>;
export type UserId = Brand<string, 'UserId'>;
export type PlaceId = Brand<string, 'PlaceId'>;
export type ClauseId = Brand<string, 'ClauseId'>;
export type DrawId = Brand<string, 'DrawId'>;

export const ROLES = ['admin', 'member'] as const;
export type Role = (typeof ROLES)[number];

export interface Player {
  readonly id: PlayerId;
  readonly name: string;
  readonly userId: UserId | null;
  readonly role: Role;
}

/**
 * Admin-managed lists (places, clauses). Never deleted, only deactivated, so old matches keep
 * their labels; inactive entries just aren't offered for new ones.
 */
export interface CatalogEntry<Id extends string> {
  readonly id: Id;
  readonly name: string;
  readonly active: boolean;
}

export type Place = CatalogEntry<PlaceId>;
export type Clause = CatalogEntry<ClauseId>;

/** A pair always has exactly two players. */
export type Team = readonly [PlayerId, PlayerId];

/** The optional extras of a decree. The pair that doesn't serve picks the side (derived). */
export interface DrawExtras {
  /** Player of each pair on the right («derecha»); the partner plays backhand («revés»). */
  readonly driveA: PlayerId;
  readonly driveB: PlayerId;
  readonly server: PlayerId;
  /** null: the decree has no clause. */
  readonly clauseId: ClauseId | null;
}

/** An accepted draw. Pending while no match points to it (derived, never stored). */
export interface Draw {
  readonly id: DrawId;
  /** Decreto number, sequential. */
  readonly number: number;
  readonly mode: DrawMode;
  readonly teamA: Team;
  readonly teamB: Team;
  readonly extras: DrawExtras | null;
  readonly createdBy: PlayerId;
  /** ISO timestamp. */
  readonly createdAt: string;
}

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
  /** Local wall-clock time, `YYYY-MM-DDTHH:mm` (no time zone: everyone plays in one place). */
  readonly playedAt: string;
  readonly placeId: PlaceId;
  readonly format: MatchFormat;
  /** The draw this match settles; null for a manual add. */
  readonly drawId: DrawId | null;
  readonly teamA: Team;
  readonly teamB: Team;
  readonly sets: readonly SetScore[];
  readonly clauseId: ClauseId | null;
  readonly note: string | null;
  readonly createdBy: PlayerId;
  /** ISO timestamp. */
  readonly createdAt: string;
}
