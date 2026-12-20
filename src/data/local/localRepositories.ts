/**
 * Local adapter: reads the seed JSON in /data (docs/decisions.md "Local-first").
 * Read-only for now; writes arrive with the local database step.
 */
import clausesFile from '@data/clauses.json';
import drawsFile from '@data/draws.json';
import matchesFile from '@data/matches.json';
import placesFile from '@data/places.json';
import playersFile from '@data/players.json';
import type { Clause, Draw, Match, Place, Player } from '@/domain/types';
import { parseClauses, parseDraws, parseMatches, parsePlaces, parsePlayers } from '../parse';
import type { Repositories } from '../repositories';

export interface LocalSeed {
  readonly players: unknown;
  readonly places: unknown;
  readonly clauses: unknown;
  readonly draws: unknown;
  readonly matches: unknown;
}

const defaultSeed: LocalSeed = {
  players: playersFile.players,
  places: placesFile.places,
  clauses: clausesFile.clauses,
  draws: drawsFile.draws,
  matches: matchesFile.matches,
};

interface Parsed {
  players: Player[];
  places: Place[];
  clauses: Clause[];
  draws: Draw[];
  matches: Match[];
}

function parseSeed(seed: LocalSeed): Parsed {
  const players = parsePlayers(seed.players);
  const places = parsePlaces(seed.places);
  const clauses = parseClauses(seed.clauses);
  const draws = parseDraws(seed.draws, { players, clauses });
  const matches = parseMatches(seed.matches, { players, places, clauses, draws });
  return { players, places, clauses, draws, matches };
}

export function createLocalRepositories(seed: LocalSeed = defaultSeed): Repositories {
  // Parse once, on first use. A bad seed rejects every call (→ the screen's error state)
  // instead of throwing during render and blanking the app.
  let parsed: Promise<Parsed> | undefined;
  const load = () => {
    parsed ??= new Promise((resolve) => {
      resolve(parseSeed(seed));
    });
    return parsed;
  };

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
