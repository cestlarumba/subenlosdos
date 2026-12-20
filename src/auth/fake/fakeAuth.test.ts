import { createFakeAuth, FAKE_SESSION_KEY } from './fakeAuth';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    has: (key: string) => data.has(key),
  };
}

describe('createFakeAuth', () => {
  it('starts signed out, signs in as the configured user, and remembers it', async () => {
    const storage = memoryStorage();
    const auth = createFakeAuth({ userId: 'u-miguel', role: 'admin', storage });

    expect(await auth.getSession()).toBeNull();
    expect(await auth.signIn()).toEqual({ userId: 'u-miguel', role: 'admin' });
    expect(storage.has(FAKE_SESSION_KEY)).toBe(true);

    const afterReload = createFakeAuth({ userId: 'u-miguel', role: 'admin', storage });
    expect(await afterReload.getSession()).toEqual({ userId: 'u-miguel', role: 'admin' });
  });

  it('signs out', async () => {
    const storage = memoryStorage();
    const auth = createFakeAuth({ userId: 'u-maxi', role: 'member', storage });
    await auth.signIn();
    await auth.signOut();
    expect(await auth.getSession()).toBeNull();
  });
});
