/** Places and clauses share one shape: id, name, active (docs/spec.md §2). */
import type { Clause, Place } from '@/domain/types';
import { bool, list, text } from './primitives';

function parseCatalog(value: unknown, path: string) {
  return list(value, path, (raw, p) => ({
    id: text(raw.id, `${p}.id`),
    name: text(raw.name, `${p}.name`),
    active: bool(raw.active, `${p}.active`),
  }));
}

export const parsePlaces = (value: unknown, path = 'places'): Place[] =>
  parseCatalog(value, path) as Place[];

export const parseClauses = (value: unknown, path = 'clauses'): Clause[] =>
  parseCatalog(value, path) as Clause[];
