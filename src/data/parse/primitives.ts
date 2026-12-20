/**
 * Building blocks for boundary validation (docs/engineering.md): each returns a typed value or
 * throws a DataError naming the path of the bad value.
 */
import type { PlayerId, Team } from '@/domain/types';

export class DataError extends Error {
  constructor(path: string, problem: string) {
    super(`Invalid data at ${path}: ${problem}`);
    this.name = 'DataError';
  }
}

export type Json = Record<string, unknown>;

/** Local wall-clock date-time without a zone (docs/spec.md §2). */
const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/** Checks the calendar and clock ranges (Date.parse rolls 02-31 over to 03-03). */
function isRealDateTime([year, month, day, hour, minute]: readonly number[]): boolean {
  if (year === undefined || month === undefined || day === undefined) return false;
  if (hour === undefined || minute === undefined) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth && hour <= 23 && minute <= 59;
}

export function object(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DataError(path, 'expected an object');
  }
  return value as Json;
}

export function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new DataError(path, 'expected an array');
  return value;
}

export function text(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new DataError(path, 'expected a non-empty string');
  }
  return value;
}

export function bool(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') throw new DataError(path, 'expected true or false');
  return value;
}

export function nullable<T>(
  value: unknown,
  path: string,
  parse: (v: unknown, p: string) => T,
): T | null {
  return value === null || value === undefined ? null : parse(value, path);
}

export function count(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new DataError(path, 'expected a non-negative integer');
  }
  return value;
}

export function oneOf<T extends string>(value: unknown, path: string, options: readonly T[]): T {
  const found = options.find((o) => o === value);
  if (found === undefined) {
    throw new DataError(path, `expected one of ${options.join(', ')}`);
  }
  return found;
}

export function localDateTime(value: unknown, path: string): string {
  const raw = text(value, path);
  const parts = LOCAL_DATE_TIME.exec(raw)?.slice(1).map(Number);
  if (!parts || !isRealDateTime(parts)) {
    throw new DataError(path, 'expected a local date-time as YYYY-MM-DDTHH:mm');
  }
  return raw;
}

export function isoTimestamp(value: unknown, path: string): string {
  const raw = text(value, path);
  if (Number.isNaN(Date.parse(raw))) throw new DataError(path, 'expected an ISO timestamp');
  return raw;
}

/** An id that must exist in `known` (what it refers to is named in the error). */
export function reference(
  value: unknown,
  path: string,
  known: ReadonlySet<string>,
  kind: string,
): string {
  const id = text(value, path);
  if (!known.has(id)) throw new DataError(path, `unknown ${kind} "${id}"`);
  return id;
}

export const idsOf = (items: readonly { readonly id: string }[]): ReadonlySet<string> =>
  new Set(items.map((i) => i.id));

/** Two different pairs of known players. */
export function teams(raw: Json, path: string, players: ReadonlySet<string>): [Team, Team] {
  const team = (key: 'teamA' | 'teamB'): Team => {
    const ids = array(raw[key], `${path}.${key}`);
    if (ids.length !== 2) throw new DataError(`${path}.${key}`, 'a team has exactly 2 players');
    return [
      reference(ids[0], `${path}.${key}[0]`, players, 'player') as PlayerId,
      reference(ids[1], `${path}.${key}[1]`, players, 'player') as PlayerId,
    ];
  };
  const teamA = team('teamA');
  const teamB = team('teamB');
  if (new Set([...teamA, ...teamB]).size !== 4) {
    throw new DataError(path, 'the four players must be different');
  }
  return [teamA, teamB];
}

export function assertUnique(values: readonly unknown[], path: string, what = 'id'): void {
  const seen = new Set<unknown>();
  for (const value of values) {
    if (seen.has(value)) throw new DataError(path, `duplicate ${what} ${JSON.stringify(value)}`);
    seen.add(value);
  }
}

/** Parses a list of records and checks their ids don't repeat. */
export function list<T extends { readonly id: string }>(
  value: unknown,
  path: string,
  parseItem: (raw: Json, path: string) => T,
): T[] {
  const items = array(value, path).map((item, i) => {
    const p = `${path}[${String(i)}]`;
    return parseItem(object(item, p), p);
  });
  assertUnique(
    items.map((i) => i.id),
    path,
  );
  return items;
}
