/**
 * Validates a record before it is saved, with the same rules as everything read back:
 * a finished valid score, known references, a draw's own pairs, one match per draw.
 */
import type { Draw, Match } from '@/domain/types';
import type { Club } from './club';
import { parseDraws } from './draws';
import { parseMatches } from './matches';

/** What the saving side assigns. Placeholders are fine when only validating. */
export interface SaveMeta {
  readonly id: string;
  readonly number: number;
  readonly createdBy: string;
  readonly createdAt: string;
}

const lastOf = <T>(items: readonly T[]): T => {
  const last = items.at(-1);
  if (last === undefined) throw new Error('Nothing parsed');
  return last;
};

export function parseNewMatch(club: Club, match: object, meta: SaveMeta): Match {
  const all = parseMatches([...club.matches, { ...match, ...meta }], club);
  return lastOf(all);
}

export function parseNewDraw(club: Club, draw: object, meta: SaveMeta): Draw {
  const all = parseDraws([...club.draws, { ...draw, ...meta }], club);
  return lastOf(all);
}

/** An edited acta, checked like any other: its id, number and author stay. */
export function parseEditedMatch(club: Club, id: string, match: object): Match {
  const existing = club.matches.find((m) => m.id === id);
  if (!existing) throw new Error(`Acta ${id} not found`);
  const { id: keptId, number, createdBy, createdAt } = existing;
  const edited = { ...match, id: keptId, number, createdBy, createdAt };
  const all = parseMatches([...club.matches.filter((m) => m.id !== id), edited], club);
  const parsed = all.find((m) => m.id === id);
  if (!parsed) throw new Error(`Acta ${id} not parsed`);
  return parsed;
}

/** Placeholders for validating before the database assigns the real values. */
export function validationMeta(club: Club, kind: 'match' | 'draw'): SaveMeta {
  const existing = kind === 'match' ? club.matches : club.draws;
  return {
    id: `new-${kind}`,
    number: Math.max(0, ...existing.map((r) => r.number)) + 1,
    createdBy: club.players[0]?.id ?? '',
    createdAt: new Date().toISOString(),
  };
}
