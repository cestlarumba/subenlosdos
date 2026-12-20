import type { Club } from './parse';
import type { Repositories } from './repositories';

/** Repositories over a loader of the whole (validated) club. Adapters differ only in `load`. */
export function clubRepositories(load: () => Promise<Club>): Repositories {
  return {
    players: { list: async () => (await load()).players },
    places: { list: async () => (await load()).places },
    clauses: { list: async () => (await load()).clauses },
    draws: {
      list: async () => (await load()).draws,
      get: async (id) => (await load()).draws.find((d) => d.id === id) ?? null,
    },
    matches: {
      list: async () => (await load()).matches,
      get: async (id) => (await load()).matches.find((m) => m.id === id) ?? null,
    },
  };
}
