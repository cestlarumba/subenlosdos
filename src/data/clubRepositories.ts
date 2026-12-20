import type { DrawId, MatchId } from '@/domain/types';
import type { Club } from './parse';
import type { NewDraw, NewMatch, Repositories, Saved } from './repositories';

/** How an adapter saves. Reading is shared: adapters differ only in `load` and these. */
export interface ClubWriters {
  readonly createMatch: (match: NewMatch, key: string) => Promise<Saved<MatchId>>;
  readonly createDraw: (draw: NewDraw, key: string) => Promise<Saved<DrawId>>;
  readonly updateMatch: (id: MatchId, match: NewMatch) => Promise<Saved<MatchId>>;
  readonly removeMatch: (id: MatchId) => Promise<void>;
  readonly removeDraw: (id: DrawId) => Promise<void>;
}

/**
 * When a save fails, ask whether it landed anyway (the reply can be lost after the commit on
 * a weak signal). The key is the record's id, so a fresh read answers it.
 */
function recovering<Input, Id extends string>(
  save: (input: Input, key: string) => Promise<Saved<Id>>,
  find: (key: string) => Promise<{ readonly id: Id; readonly number: number } | undefined>,
) {
  return async (input: Input, key: string): Promise<Saved<Id>> => {
    try {
      return await save(input, key);
    } catch (error) {
      const landed = await find(key).catch(() => undefined);
      if (landed) return { id: landed.id, number: landed.number };
      throw error;
    }
  };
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
      create: recovering(writers.createDraw, async (key) =>
        (await load()).draws.find((d) => d.id === key),
      ),
      remove: writers.removeDraw,
    },
    matches: {
      list: async () => (await load()).matches,
      get: async (id) => (await load()).matches.find((m) => m.id === id) ?? null,
      create: recovering(writers.createMatch, async (key) =>
        (await load()).matches.find((m) => m.id === key),
      ),
      update: writers.updateMatch,
      remove: writers.removeMatch,
    },
  };
}
