/**
 * Runtime validation at the data boundary (docs/engineering.md): raw JSON / API rows become
 * typed domain objects here, or fail loudly with the path of the bad value.
 */
import { isClauseId } from '@/config/rules';
import { matchResult } from '@/domain/scoring';
import type {
  Match,
  MatchId,
  Player,
  PlayerId,
  SetScore,
  Team,
  Tiebreak,
  UserId,
} from '@/domain/types';

export class DataError extends Error {
  constructor(path: string, problem: string) {
    super(`Invalid data at ${path}: ${problem}`);
    this.name = 'DataError';
  }
}

type Json = Record<string, unknown>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function object(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DataError(path, 'expected an object');
  }
  return value as Json;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new DataError(path, 'expected an array');
  return value;
}

function text(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new DataError(path, 'expected a non-empty string');
  }
  return value;
}

function nullable<T>(value: unknown, path: string, parse: (v: unknown, p: string) => T): T | null {
  return value === null || value === undefined ? null : parse(value, path);
}

function count(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new DataError(path, 'expected a non-negative integer');
  }
  return value;
}

function isoDate(value: unknown, path: string): string {
  const raw = text(value, path);
  if (!ISO_DATE.test(raw) || Number.isNaN(Date.parse(raw))) {
    throw new DataError(path, 'expected a date as YYYY-MM-DD');
  }
  return raw;
}

function isoTimestamp(value: unknown, path: string): string {
  const raw = text(value, path);
  if (Number.isNaN(Date.parse(raw))) throw new DataError(path, 'expected an ISO timestamp');
  return raw;
}

function playerId(value: unknown, path: string, known: ReadonlySet<string>): PlayerId {
  const id = text(value, path);
  if (!known.has(id)) throw new DataError(path, `unknown player "${id}"`);
  return id as PlayerId;
}

function team(value: unknown, path: string, known: ReadonlySet<string>): Team {
  const ids = array(value, path);
  if (ids.length !== 2) throw new DataError(path, 'a team has exactly 2 players');
  return [playerId(ids[0], `${path}[0]`, known), playerId(ids[1], `${path}[1]`, known)];
}

function tiebreak(value: unknown, path: string): Tiebreak {
  const raw = object(value, path);
  return {
    pointsA: count(raw.pointsA, `${path}.pointsA`),
    pointsB: count(raw.pointsB, `${path}.pointsB`),
  };
}

function setScore(value: unknown, path: string): SetScore {
  const raw = object(value, path);
  return {
    gamesA: count(raw.gamesA, `${path}.gamesA`),
    gamesB: count(raw.gamesB, `${path}.gamesB`),
    tiebreak: nullable(raw.tiebreak, `${path}.tiebreak`, tiebreak),
  };
}

export function parsePlayers(value: unknown, path = 'players'): Player[] {
  const players = array(value, path).map((item, i): Player => {
    const p = `${path}[${i}]`;
    const raw = object(item, p);
    return {
      id: text(raw.id, `${p}.id`) as PlayerId,
      name: text(raw.name, `${p}.name`),
      userId: nullable(raw.userId, `${p}.userId`, text) as UserId | null,
    };
  });
  assertUnique(
    players.map((p) => p.id),
    path,
  );
  return players;
}

export function parseMatches(
  value: unknown,
  players: readonly Player[],
  path = 'matches',
): Match[] {
  const known = new Set<string>(players.map((p) => p.id));
  const matches = array(value, path).map((item, i): Match => {
    const p = `${path}[${i}]`;
    const raw = object(item, p);
    const teamA = team(raw.teamA, `${p}.teamA`, known);
    const teamB = team(raw.teamB, `${p}.teamB`, known);
    if (new Set([...teamA, ...teamB]).size !== 4) {
      throw new DataError(p, 'the four players must be different');
    }
    const clause = raw.clause ?? null;
    if (clause !== null && !isClauseId(clause)) {
      throw new DataError(`${p}.clause`, `unknown clause ${JSON.stringify(clause)}`);
    }
    const sets = array(raw.sets, `${p}.sets`).map((s, j) => setScore(s, `${p}.sets[${j}]`));
    const result = matchResult(sets);
    if (result.status !== 'won') {
      const why = result.status === 'invalid' ? result.reason : 'no winner';
      throw new DataError(`${p}.sets`, `not a finished, valid match (${why})`);
    }
    return {
      id: text(raw.id, `${p}.id`) as MatchId,
      number: count(raw.number, `${p}.number`),
      playedAt: isoDate(raw.playedAt, `${p}.playedAt`),
      teamA,
      teamB,
      sets,
      clause,
      note: nullable(raw.note, `${p}.note`, text),
      createdBy: playerId(raw.createdBy, `${p}.createdBy`, known),
      createdAt: isoTimestamp(raw.createdAt, `${p}.createdAt`),
    };
  });
  assertUnique(
    matches.map((m) => m.id),
    path,
  );
  return matches;
}

function assertUnique(ids: readonly string[], path: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) throw new DataError(path, `duplicate id "${id}"`);
    seen.add(id);
  }
}
