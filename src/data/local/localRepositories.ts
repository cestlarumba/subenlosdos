/**
 * Local adapter: reads the seed JSON in /data (docs/decisions.md "Local-first").
 * Read-only for now; writes arrive with the local database step.
 */
import clausesFile from '@data/clauses.json';
import drawsFile from '@data/draws.json';
import matchesFile from '@data/matches.json';
import placesFile from '@data/places.json';
import playersFile from '@data/players.json';
import { clubRepositories } from '../clubRepositories';
import { parseClub, type Club, type RawClub } from '../parse';
import type { Repositories } from '../repositories';

export type LocalSeed = RawClub;

const defaultSeed: LocalSeed = {
  players: playersFile.players,
  places: placesFile.places,
  clauses: clausesFile.clauses,
  draws: drawsFile.draws,
  matches: matchesFile.matches,
};

export function createLocalRepositories(seed: LocalSeed = defaultSeed): Repositories {
  // Parse once, on first use. A bad seed rejects every call (→ the screen's error state)
  // instead of throwing during render and blanking the app.
  let parsed: Promise<Club> | undefined;
  return clubRepositories(() => {
    parsed ??= new Promise((resolve) => {
      resolve(parseClub(seed));
    });
    return parsed;
  });
}
