/**
 * Against the real local database (`supabase start` + `supabase db reset`). Skipped unless
 * SUPABASE_IT=1: `SUPABASE_IT=1 npx vitest run supabase.integration`.
 */
import { createClient } from '@supabase/supabase-js';
import { createSupabaseAuth } from '@/auth/supabase/supabaseAuth';
import type { Database } from '@/supabase/database.types';
import { createSupabaseRepositories } from './supabaseRepositories';

const LOCAL = {
  url: 'http://127.0.0.1:54321',
  // The CLI's fixed local publishable key: public, and only valid on this machine.
  key: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
  login: { kind: 'password', email: 'maxi@subenlosdos.local', password: 'suben-local' },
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
});
