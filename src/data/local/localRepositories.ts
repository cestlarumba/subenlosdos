/**
 * Local adapter: reads the seed JSON in /data (docs/decisions.md "Local-first").
 * Saves stay in memory for the session; the database adapter is the one that persists.
 */
import clausesFile from '@data/clauses.json';
import drawsFile from '@data/draws.json';
import matchesFile from '@data/matches.json';
import placesFile from '@data/places.json';
import playersFile from '@data/players.json';
import { clubRepositories } from '../clubRepositories';
import {
  parseClub,
  parseNewDraw,
  parseNewMatch,
  validationMeta,
  type Club,
  type RawClub,
  type SaveMeta,
} from '../parse';
import type { Repositories } from '../repositories';

export type LocalSeed = RawClub;

const defaultSeed: LocalSeed = {
  players: playersFile.players,
  places: placesFile.places,
  clauses: clausesFile.clauses,
  draws: drawsFile.draws,
  matches: matchesFile.matches,
};

/**
 * Writes stay in memory for the session (JSON mode has no storage). The author is the first
 * admin, matching the fake login.
 */
export function createLocalRepositories(seed: LocalSeed = defaultSeed): Repositories {
  // Parse once, on first use. A bad seed rejects every call (→ the screen's error state)
  // instead of throwing during render and blanking the app.
  let club: Promise<Club> | undefined;
  const load = () => {
    club ??= new Promise((resolve) => {
      resolve(parseClub(seed));
    });
    return club;
  };

  const metaFor = (current: Club, kind: 'match' | 'draw'): SaveMeta => {
    const author = current.players.find((p) => p.role === 'admin') ?? current.players[0];
    return {
      ...validationMeta(current, kind),
      id: `local-${kind}-${String(Date.now())}`,
      createdBy: author?.id ?? '',
    };
  };

  return clubRepositories(load, {
    createMatch: async (input) => {
      const current = await load();
      const saved = parseNewMatch(current, input, metaFor(current, 'match'));
      club = Promise.resolve({ ...current, matches: [...current.matches, saved] });
      return { id: saved.id, number: saved.number };
    },
    createDraw: async (input) => {
      const current = await load();
      const saved = parseNewDraw(current, input, metaFor(current, 'draw'));
      club = Promise.resolve({ ...current, draws: [...current.draws, saved] });
      return { id: saved.id, number: saved.number };
    },
  });
}
