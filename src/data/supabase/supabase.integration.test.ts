/**
 * Against the real local database (`supabase start` + `supabase db reset`). Skipped unless
 * SUPABASE_IT=1: `SUPABASE_IT=1 npx vitest run supabase.integration`.
 */
import { createClient } from '@supabase/supabase-js';
import { createSupabaseAuth } from '@/auth/supabase/supabaseAuth';
import type { PlaceId, Team } from '@/domain/types';
import type { Database } from '@/supabase/database.types';
import { newSaveKey } from '../saveKey';
import { createSupabaseRepositories } from './supabaseRepositories';

const LOCAL = {
  url: 'http://127.0.0.1:54321',
  // The CLI's fixed local publishable key: public, and only valid on this machine.
  key: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
  login: { kind: 'password', email: 'maxi@subenlosdos.local', password: 'suben-local' },
  admin: 'miguel@subenlosdos.local',
} as const;

describe.runIf(import.meta.env.SUPABASE_IT === '1')('local Supabase', () => {
  it('reads the seeded club once a member is signed in', async () => {
    const client = createClient<Database>(LOCAL.url, LOCAL.key, {
      auth: { persistSession: false },
    });
    const repos = createSupabaseRepositories(() => client);
    await expect(repos.matches.list()).rejects.toThrow(/Reading/);

    const session = await createSupabaseAuth(() => client).signIn(LOCAL.login);
    expect(session.role).toBe('member');
    expect((await repos.matches.list()).length).toBeGreaterThan(0);
    expect((await repos.players.list()).map((p) => p.name)).toContain('Ñete');
  });

  it('lets the admin save, correct and annul an acta; a member cannot annul it', async () => {
    const signedIn = async (email: string) => {
      const client = createClient<Database>(LOCAL.url, LOCAL.key, {
        auth: { persistSession: false },
      });
      await createSupabaseAuth(() => client).signIn({ ...LOCAL.login, email });
      return createSupabaseRepositories(() => client);
    };
    const repos = await signedIn(LOCAL.admin);
    const before = await repos.matches.list();
    const acta = {
      playedAt: '2026-12-21T19:30',
      placeId: 'pl-club-norte' as PlaceId,
      format: 'superTiebreak' as const,
      drawId: null,
      teamA: ['p-miguel', 'p-nete'] as unknown as Team,
      teamB: ['p-alvaro', 'p-maxi'] as unknown as Team,
      sets: [
        { gamesA: 6, gamesB: 4, tiebreak: null },
        { gamesA: 3, gamesB: 6, tiebreak: null },
        { gamesA: 1, gamesB: 0, tiebreak: { pointsA: 10, pointsB: 8 } },
      ],
      clauseId: null,
      note: 'Prueba de integración',
    };
    const saved = await repos.matches.create(acta, newSaveKey());
    try {
      expect(saved.number).toBe(Math.max(...before.map((m) => m.number)) + 1);
      const back = await repos.matches.get(saved.id);
      expect(back?.sets[2]?.tiebreak).toEqual({ pointsA: 10, pointsB: 8 });
      expect(back?.createdBy).toBe('p-miguel');

      const corrected = { ...acta, format: 'full' as const, sets: acta.sets.slice(0, 2) };
      const edited = await repos.matches.update(saved.id, {
        ...corrected,
        sets: [
          { gamesA: 6, gamesB: 4, tiebreak: null },
          { gamesA: 6, gamesB: 3, tiebreak: null },
        ],
        note: 'Corregida',
      });
      expect(edited).toEqual(saved);
      expect(await repos.matches.get(saved.id)).toMatchObject({
        note: 'Corregida',
        format: 'full',
      });

      const member = await signedIn(LOCAL.login.email);
      await expect(member.matches.remove(saved.id)).rejects.toThrow(/not allowed/);
    } finally {
      // Leave the local database as it was (sets go with it: on delete cascade).
      await repos.matches.remove(saved.id);
    }
    expect(await repos.matches.get(saved.id)).toBeNull();
  });
});
