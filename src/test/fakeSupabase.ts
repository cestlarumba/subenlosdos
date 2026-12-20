/**
 * A stand-in for the bits of the Supabase client the adapters use, so they can be tested
 * without a database. Tables are plain arrays; every `select` is counted.
 */
import type { ClubClient } from '@/supabase/client';

interface FakeOptions {
  readonly tables?: Record<string, unknown[]>;
  /** Table whose reads fail. */
  readonly failing?: string;
  /** The signed-in user (auth). */
  readonly userId?: string | null;
}

export function fakeSupabase({ tables = {}, failing, userId = null }: FakeOptions = {}) {
  const calls = { select: 0 };
  let signedIn = userId;

  const query = (table: string) => {
    const filters: [string, unknown][] = [];
    const result = () => {
      if (table === failing) return { data: null, error: { message: 'boom' } };
      const rows = (tables[table] ?? []).filter((row) =>
        filters.every(([column, value]) => (row as Record<string, unknown>)[column] === value),
      );
      return { data: rows, error: null };
    };
    const builder = {
      select: () => {
        calls.select += 1;
        return builder;
      },
      eq: (column: string, value: unknown) => {
        filters.push([column, value]);
        return builder;
      },
      maybeSingle: () => {
        const { data, error } = result();
        return Promise.resolve({ data: data?.[0] ?? null, error });
      },
      then: (resolve: (value: ReturnType<typeof result>) => unknown) =>
        Promise.resolve(result()).then(resolve),
    };
    return builder;
  };

  const listeners: ((event: string) => void)[] = [];
  const auth = {
    onAuthStateChange: (listener: (event: string) => void) => {
      listeners.push(listener);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              listeners.splice(listeners.indexOf(listener), 1);
            },
          },
        },
      };
    },
    getSession: () =>
      Promise.resolve({
        data: { session: signedIn ? { user: { id: signedIn } } : null },
        error: null,
      }),
    signInWithPassword: ({ email, password }: { email: string; password: string }) => {
      const ok = password === 'right';
      signedIn = ok ? `uid-${email}` : null;
      return Promise.resolve(
        ok
          ? { data: { user: { id: signedIn } }, error: null }
          : { data: { user: null }, error: new Error('Invalid login credentials') },
      );
    },
    signOut: () => {
      signedIn = null;
      return Promise.resolve({ error: null });
    },
  };

  /** Simulates Supabase reporting an auth event (e.g. SIGNED_OUT from another tab). */
  const emit = (event: string) => {
    for (const listener of [...listeners]) listener(event);
  };

  return { client: { from: query, auth } as unknown as ClubClient, calls, emit, listeners };
}
