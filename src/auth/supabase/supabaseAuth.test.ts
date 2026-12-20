import { fakeSupabase } from '@/test/fakeSupabase';
import { createSupabaseAuth } from './supabaseAuth';

const tables = {
  players: [
    { id: 'p-miguel', user_id: 'uid-miguel@x', role: 'admin' },
    { id: 'p-maxi', user_id: 'uid-maxi@x', role: 'member' },
  ],
};
const login = (email: string, password = 'right') =>
  ({ kind: 'password', email, password }) as const;

describe('createSupabaseAuth', () => {
  it('restores a session with the role from the player row', async () => {
    const auth = createSupabaseAuth(fakeSupabase({ tables, userId: 'uid-miguel@x' }).client);
    expect(await auth.getSession()).toEqual({ userId: 'uid-miguel@x', role: 'admin' });
  });

  it('signs in with a password and signs out', async () => {
    const auth = createSupabaseAuth(fakeSupabase({ tables }).client);
    expect(await auth.getSession()).toBeNull();
    expect(await auth.signIn(login('maxi@x'))).toEqual({ userId: 'uid-maxi@x', role: 'member' });
    await auth.signOut();
    expect(await auth.getSession()).toBeNull();
  });

  it('only lets a login without a player row read', async () => {
    const auth = createSupabaseAuth(fakeSupabase({ tables }).client);
    expect((await auth.signIn(login('stranger@x'))).role).toBe('member');
  });

  it('rejects wrong passwords and sign-ins without a method', async () => {
    const auth = createSupabaseAuth(fakeSupabase({ tables }).client);
    await expect(auth.signIn(login('maxi@x', 'wrong'))).rejects.toThrow('Invalid login');
    await expect(auth.signIn()).rejects.toThrow(/Google/);
  });
});
