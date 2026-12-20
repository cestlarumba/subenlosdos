import { DRAW_MODES } from '@/config/rules';
import type {
  Clause,
  ClauseId,
  Draw,
  DrawExtras,
  DrawId,
  Player,
  PlayerId,
  Team,
} from '@/domain/types';
import {
  assertUnique,
  count,
  DataError,
  idsOf,
  isoTimestamp,
  type Json,
  list,
  nullable,
  object,
  oneOf,
  reference,
  teams,
  text,
} from './primitives';

function member(value: unknown, path: string, allowed: readonly PlayerId[]): PlayerId {
  const id = text(value, path);
  if (!allowed.includes(id as PlayerId)) {
    throw new DataError(path, `"${id}" is not one of ${allowed.join(', ')}`);
  }
  return id as PlayerId;
}

function extras(
  raw: Json,
  path: string,
  [teamA, teamB]: readonly [Team, Team],
  clauses: ReadonlySet<string>,
): DrawExtras {
  return {
    driveA: member(raw.driveA, `${path}.driveA`, teamA),
    driveB: member(raw.driveB, `${path}.driveB`, teamB),
    server: member(raw.server, `${path}.server`, [...teamA, ...teamB]),
    clauseId: nullable(
      raw.clauseId,
      `${path}.clauseId`,
      (v, p) => reference(v, p, clauses, 'clause') as ClauseId,
    ),
  };
}

export function parseDraws(
  value: unknown,
  refs: { players: readonly Player[]; clauses: readonly Clause[] },
  path = 'draws',
): Draw[] {
  const players = idsOf(refs.players);
  const clauses = idsOf(refs.clauses);
  const draws = list(value, path, (raw, p): Draw => {
    const pairs = teams(raw, p, players);
    const [teamA, teamB] = pairs;
    return {
      id: text(raw.id, `${p}.id`) as DrawId,
      number: count(raw.number, `${p}.number`),
      mode: oneOf(raw.mode, `${p}.mode`, DRAW_MODES),
      teamA,
      teamB,
      extras: nullable(raw.extras, `${p}.extras`, (v, ep) =>
        extras(object(v, ep), ep, pairs, clauses),
      ),
      createdBy: reference(raw.createdBy, `${p}.createdBy`, players, 'player') as PlayerId,
      createdAt: isoTimestamp(raw.createdAt, `${p}.createdAt`),
    };
  });
  assertUnique(
    draws.map((d) => d.number),
    path,
    'number',
  );
  return draws;
}
