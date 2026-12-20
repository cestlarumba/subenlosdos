import type { DrawId, MatchId, PlaceId, Team } from '@/domain/types';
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

  describe('saving (in memory)', () => {
    it('saves a match with the next number by the admin, settling its draw', async () => {
      const repos = createLocalRepositories();
      const d3 = await repos.draws.get('d-0003' as DrawId);
      if (!d3) throw new Error('seed without d-0003');
      const newMatch = {
        playedAt: '2026-12-21T19:30',
        placeId: 'pl-club-norte' as PlaceId,
        format: 'full' as const,
        drawId: d3.id,
        teamA: d3.teamB,
        teamB: d3.teamA,
        sets: [
          { gamesA: 6, gamesB: 4, tiebreak: null },
          { gamesA: 6, gamesB: 1, tiebreak: null },
        ],
        clauseId: null,
        note: null,
      };
      const saved = await repos.matches.create(newMatch, 'k-1');
      expect(saved.number).toBe(7);
      // A retry with the same key returns the same acta, not a second one.
      expect(await repos.matches.create(newMatch, 'k-1')).toEqual(saved);
      expect(await repos.matches.list()).toHaveLength(7);
      expect((await repos.matches.get(saved.id))?.createdBy).toBe('p-miguel');
      expect(pendingDraws(await repos.draws.list(), await repos.matches.list())).toEqual([]);
    });

    it('refuses a second match for the same draw', async () => {
      const repos = createLocalRepositories();
      const m5 = await repos.matches.get('m-0005' as MatchId);
      if (!m5) throw new Error('seed without m-0005');
      await expect(repos.matches.create({ ...m5 }, 'k-2')).rejects.toThrow(/draw/);
    });

    it('accepts a draw with the next number', async () => {
      const repos = createLocalRepositories();
      const saved = await repos.draws.create(
        {
          mode: 'random',
          teamA: ['p-miguel', 'p-nete'] as unknown as Team,
          teamB: ['p-alvaro', 'p-maxi'] as unknown as Team,
          extras: null,
        },
        'k-3',
      );
      expect(saved.number).toBe(4);
      expect((await repos.draws.list()).at(-1)?.id).toBe(saved.id);
    });
  });

  describe('editing and deleting (in memory)', () => {
    it('edits an acta, keeping its number and author', async () => {
      const repos = createLocalRepositories();
      const m4 = await repos.matches.get('m-0004' as MatchId);
      if (!m4) throw new Error('seed without m-0004');
      const { id, number, createdBy, createdAt, ...input } = m4;
      const saved = await repos.matches.update(id, { ...input, note: 'Corregida' });
      expect(saved).toEqual({ id, number });
      expect(await repos.matches.get(id)).toMatchObject({
        number,
        createdBy,
        createdAt,
        note: 'Corregida',
      });
      await expect(repos.matches.update(id, { ...input, sets: [] })).rejects.toThrow();
    });

    it('deletes an acta; its draw is pending again', async () => {
      const repos = createLocalRepositories();
      await repos.matches.remove('m-0006' as MatchId);
      expect(await repos.matches.get('m-0006' as MatchId)).toBeNull();
      const pending = pendingDraws(await repos.draws.list(), await repos.matches.list());
      expect(pending.map((d) => d.id)).toEqual(['d-0002', 'd-0003']);
    });

    it('deletes a pending draw, but not one with an acta', async () => {
      const repos = createLocalRepositories();
      await repos.draws.remove('d-0003' as DrawId);
      expect(await repos.draws.get('d-0003' as DrawId)).toBeNull();
      await expect(repos.draws.remove('d-0001' as DrawId)).rejects.toThrow(/already has an acta/);
    });
  });
});
