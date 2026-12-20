import type { DrawId, MatchId } from '@/domain/types';
import { pendingDraws } from '@/domain/draw';
import { createLocalRepositories, type LocalSeed } from './localRepositories';

describe('createLocalRepositories', () => {
  it('loads and validates the committed seed data', async () => {
    const repos = createLocalRepositories();
    const players = await repos.players.list();
    const matches = await repos.matches.list();

    expect(players.map((p) => p.name)).toEqual(['Miguel', 'Ñete', 'Álvaro', 'Maxi']);
    expect(players.filter((p) => p.role === 'admin').map((p) => p.name)).toEqual(['Miguel']);
    expect(matches).toHaveLength(6);
    expect((await repos.places.list()).length).toBeGreaterThan(0);
    expect((await repos.clauses.list()).length).toBeGreaterThan(0);
  });

  it('seeds one pending draw', async () => {
    const repos = createLocalRepositories();
    const pending = pendingDraws(await repos.draws.list(), await repos.matches.list());
    expect(pending.map((d) => d.number)).toEqual([3]);
  });

  it('gets matches and draws by id, or null', async () => {
    const repos = createLocalRepositories();
    expect((await repos.matches.get('m-0006' as MatchId))?.number).toBe(6);
    expect(await repos.matches.get('missing' as MatchId)).toBeNull();
    expect((await repos.draws.get('d-0003' as DrawId))?.number).toBe(3);
  });

  it('rejects every call (instead of throwing at creation) when the seed is invalid', async () => {
    const seed: LocalSeed = { players: [], places: [], clauses: [], draws: [], matches: [{}] };
    const repos = createLocalRepositories(seed);
    await expect(repos.matches.list()).rejects.toThrow(/Invalid data at matches\[0\]/);
    await expect(repos.players.list()).rejects.toThrow(/Invalid data at matches\[0\]/);
  });
});
