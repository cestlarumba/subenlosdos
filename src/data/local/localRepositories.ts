/**
 * Local adapter: reads the seed JSON in /data (docs/decisions.md "Local-first").
 * Read-only for now; writes arrive with the local database step.
 */
import matchesFile from '@data/matches.json';
import playersFile from '@data/players.json';
import type { Match, Player } from '@/domain/types';
import { parseMatches, parsePlayers } from '../parse';
import type { Repositories } from '../repositories';

interface LocalSeed {
  readonly players: unknown;
  readonly matches: unknown;
}

const defaultSeed: LocalSeed = { players: playersFile.players, matches: matchesFile.matches };

export function createLocalRepositories(seed: LocalSeed = defaultSeed): Repositories {
  // Parse once, on first use. A bad seed rejects every call (→ the screen's error state)
  // instead of throwing during render and blanking the app.
  let parsed: Promise<{ players: Player[]; matches: Match[] }> | undefined;
  const load = () => {
    parsed ??= new Promise((resolve) => {
      const players = parsePlayers(seed.players);
      resolve({ players, matches: parseMatches(seed.matches, players) });
    });
    return parsed;
  };

  return {
    players: {
      list: async () => (await load()).players,
    },
    matches: {
      list: async () => (await load()).matches,
      get: async (id) => (await load()).matches.find((m) => m.id === id) ?? null,
    },
  };
}
