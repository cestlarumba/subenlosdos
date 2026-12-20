import type { MatchId } from '@/domain/types';
import { createLocalRepositories } from './localRepositories';

describe('createLocalRepositories', () => {
  it('loads and validates the committed seed data', async () => {
    const repos = createLocalRepositories();
    const players = await repos.players.list();
    const matches = await repos.matches.list();

    expect(players.map((p) => p.name)).toEqual(['Miguel', 'Ñete', 'Álvaro', 'Maxi']);
    expect(matches).toHaveLength(6);
    expect(new Set(matches.map((m) => m.number)).size).toBe(matches.length);
  });

  it('gets a match by id, or null', async () => {
    const repos = createLocalRepositories();
    expect((await repos.matches.get('m-0006' as MatchId))?.number).toBe(6);
    expect(await repos.matches.get('missing' as MatchId)).toBeNull();
  });

  it('fails at creation when the seed is invalid', () => {
    expect(() => createLocalRepositories({ players: [], matches: [{}] })).toThrow(
      /Invalid data at matches\[0\]/,
    );
  });
});
