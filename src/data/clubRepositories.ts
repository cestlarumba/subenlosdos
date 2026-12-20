import type { DrawId, MatchId } from '@/domain/types';
import type { Club } from './parse';
import type { NewDraw, NewMatch, Repositories, Saved } from './repositories';

/** How an adapter saves. Reading is shared: adapters differ only in `load` and these. */
export interface ClubWriters {
  readonly createMatch: (match: NewMatch, key: string) => Promise<Saved<MatchId>>;
  readonly createDraw: (draw: NewDraw, key: string) => Promise<Saved<DrawId>>;
}

/** Repositories over a loader of the whole (validated) club, plus the adapter's writers. */
export function clubRepositories(load: () => Promise<Club>, writers: ClubWriters): Repositories {
  return {
    players: { list: async () => (await load()).players },
    places: { list: async () => (await load()).places },
    clauses: { list: async () => (await load()).clauses },
    draws: {
      list: async () => (await load()).draws,
      get: async (id) => (await load()).draws.find((d) => d.id === id) ?? null,
      create: writers.createDraw,
    },
    matches: {
      list: async () => (await load()).matches,
      get: async (id) => (await load()).matches.find((m) => m.id === id) ?? null,
      create: writers.createMatch,
    },
  };
}
