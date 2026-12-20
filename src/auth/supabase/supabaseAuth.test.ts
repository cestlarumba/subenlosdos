import { fakeSupabase } from '@/test/fakeSupabase';
import { createSupabaseAuth } from './supabaseAuth';

/** One fake per adapter: the adapter asks for its client on every call. */
const once = (options: Parameters<typeof fakeSupabase>[0]) => {
  const { client } = fakeSupabase(options);
  return () => client;
};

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
    const auth = createSupabaseAuth(once({ tables, userId: 'uid-miguel@x' }));
    expect(await auth.getSession()).toEqual({ userId: 'uid-miguel@x', role: 'admin' });
  });

  it('signs in with a password and signs out', async () => {
    const auth = createSupabaseAuth(once({ tables }));
    expect(await auth.getSession()).toBeNull();
    expect(await auth.signIn(login('maxi@x'))).toEqual({ userId: 'uid-maxi@x', role: 'member' });
    await auth.signOut();
    expect(await auth.getSession()).toBeNull();
  });

  it('only lets a login without a player row read', async () => {
    const auth = createSupabaseAuth(once({ tables }));
    expect((await auth.signIn(login('stranger@x'))).role).toBe('member');
  });

  it('rejects wrong passwords and sign-ins without a method', async () => {
    const auth = createSupabaseAuth(once({ tables }));
    await expect(auth.signIn(login('maxi@x', 'wrong'))).rejects.toThrow('Invalid login');
    await expect(auth.signIn()).rejects.toThrow(/Google/);
  });

  it('reports sign-outs that happen elsewhere, until unsubscribed', () => {
    const fake = fakeSupabase({ tables });
    const auth = createSupabaseAuth(() => fake.client);
    let signedOut = 0;
    const stop = auth.onSignedOut?.(() => (signedOut += 1));
    fake.emit('TOKEN_REFRESHED');
    fake.emit('SIGNED_OUT');
    stop?.();
    fake.emit('SIGNED_OUT');
    expect(signedOut).toBe(1);
    expect(fake.listeners).toHaveLength(0);
  });

  it('fails softly when the client cannot be created', async () => {
    const auth = createSupabaseAuth(() => {
      throw new Error('missing settings');
    });
    await expect(auth.getSession()).rejects.toThrow('missing settings');
    expect(() => auth.onSignedOut?.(() => undefined)()).not.toThrow();
  });
});
