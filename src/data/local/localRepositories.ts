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
  parseEditedMatch,
  parseNewDraw,
  parseNewMatch,
  validationMeta,
  type Club,
  type RawClub,
  type SaveMeta,
} from '../parse';
import type { Repositories } from '../repositories';

export type LocalSeed = RawClub;

/** The committed JSON seed (tests derive variants from it). */
export const defaultSeed: LocalSeed = {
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

  // Like the database: the key is the record's id, so a retry finds the saved one.
  const metaFor = (current: Club, kind: 'match' | 'draw', key: string): SaveMeta => {
    const author = current.players.find((p) => p.role === 'admin') ?? current.players[0];
    return { ...validationMeta(current, kind), id: key, createdBy: author?.id ?? '' };
  };

  return clubRepositories(load, {
    createMatch: async (input, key) => {
      const current = await load();
      const already = current.matches.find((m) => m.id === key);
      if (already) return { id: already.id, number: already.number };
      const saved = parseNewMatch(current, input, metaFor(current, 'match', key));
      club = Promise.resolve({ ...current, matches: [...current.matches, saved] });
      return { id: saved.id, number: saved.number };
    },
    createDraw: async (input, key) => {
      const current = await load();
      const already = current.draws.find((d) => d.id === key);
      if (already) return { id: already.id, number: already.number };
      const saved = parseNewDraw(current, input, metaFor(current, 'draw', key));
      club = Promise.resolve({ ...current, draws: [...current.draws, saved] });
      return { id: saved.id, number: saved.number };
    },
    updateMatch: async (id, input) => {
      const current = await load();
      const saved = parseEditedMatch(current, id, input);
      const matches = current.matches.map((m) => (m.id === id ? saved : m));
      club = Promise.resolve({ ...current, matches });
      return { id: saved.id, number: saved.number };
    },
    removeMatch: async (id) => {
      const current = await load();
      club = Promise.resolve({ ...current, matches: current.matches.filter((m) => m.id !== id) });
    },
    removeDraw: async (id) => {
      const current = await load();
      // Like the database's foreign key: a draw with an acta stays.
      if (current.matches.some((m) => m.drawId === id)) {
        throw new Error(`Draw ${id} already has an acta`);
      }
      club = Promise.resolve({ ...current, draws: current.draws.filter((d) => d.id !== id) });
    },
  });
}
