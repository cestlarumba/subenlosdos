import { ROLES, type Player, type PlayerId, type UserId } from '@/domain/types';
import { list, nullable, oneOf, text } from './primitives';

export function parsePlayers(value: unknown, path = 'players'): Player[] {
  return list(value, path, (raw, p) => ({
    id: text(raw.id, `${p}.id`) as PlayerId,
    name: text(raw.name, `${p}.name`),
    userId: nullable(raw.userId, `${p}.userId`, text) as UserId | null,
    role: oneOf(raw.role, `${p}.role`, ROLES),
  }));
}
