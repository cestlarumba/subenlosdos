/**
 * Local adapter: reads the seed JSON in /data (docs/decisions.md "Local-first").
 * Read-only for now; writes arrive with the local database step.
 */
import matchesFile from '@data/matches.json';
import playersFile from '@data/players.json';
import type { Repositories } from '../repositories';
import { parseMatches, parsePlayers } from '../parse';

interface LocalSeed {
  readonly players: unknown;
  readonly matches: unknown;
}

const defaultSeed: LocalSeed = { players: playersFile.players, matches: matchesFile.matches };

export function createLocalRepositories(seed: LocalSeed = defaultSeed): Repositories {
  // Validate once, eagerly: bad seed data should fail at startup, not on some later screen.
  const players = parsePlayers(seed.players);
  const matches = parseMatches(seed.matches, players);

  return {
    players: {
      list: () => Promise.resolve(players),
    },
    matches: {
      list: () => Promise.resolve(matches),
      get: (id) => Promise.resolve(matches.find((m) => m.id === id) ?? null),
    },
  };
}
