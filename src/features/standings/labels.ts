import { copy } from '@/copy/es';
import type { DuoRecord } from '@/domain/stats';

/** «Miguel & Álvaro» */
export const duoName = ({ players: [a, b] }: DuoRecord): string => copy.teams.pair(a.name, b.name);
