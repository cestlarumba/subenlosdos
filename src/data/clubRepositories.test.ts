import type { DrawId, MatchId } from '@/domain/types';
import { clubRepositories, type ClubWriters } from './clubRepositories';
import type { Club } from './parse';
import type { NewMatch } from './repositories';

const empty: Club = { players: [], places: [], clauses: [], draws: [], matches: [] };
const newMatch = {} as NewMatch;
const unused = () => Promise.reject(new Error('unused'));
const unusedEdits = { updateMatch: unused, removeMatch: unused, removeDraw: unused };

/** A club whose matches can be "saved" behind the repository's back. */
function setup(save: (club: { current: Club }, key: string) => Promise<never>) {
  const club = { current: empty };
  const writers: ClubWriters = {
    createMatch: (_match, key) => save(club, key),
    createDraw: () => Promise.reject(new Error('unused')),
    ...unusedEdits,
  };
  return clubRepositories(() => Promise.resolve(club.current), writers);
}

describe('clubRepositories saving', () => {
  it('recognises a save that landed although its reply was lost', async () => {
    const repos = setup((club, key) => {
      club.current = {
        ...empty,
        matches: [{ id: key as MatchId, number: 7 } as Club['matches'][number]],
      };
      return Promise.reject(new Error('connection lost'));
    });
    expect(await repos.matches.create(newMatch, 'k-1')).toEqual({ id: 'k-1', number: 7 });
  });

  it('reports the failure when nothing landed', async () => {
    const repos = setup(() => Promise.reject(new Error('offline')));
    await expect(repos.matches.create(newMatch, 'k-1')).rejects.toThrow('offline');
  });

  it('reports the original failure when checking also fails', async () => {
    const writers: ClubWriters = {
      createMatch: () => Promise.reject(new Error('offline')),
      createDraw: () => Promise.reject(new Error('unused')),
      ...unusedEdits,
    };
    let loads = 0;
    const repos = clubRepositories(() => {
      loads += 1;
      return Promise.reject(new Error('still offline'));
    }, writers);
    await expect(repos.matches.create(newMatch, 'k-1')).rejects.toThrow('offline');
    expect(loads).toBe(1);
    await expect(repos.draws.get('d' as DrawId)).rejects.toThrow('still offline');
  });
});
