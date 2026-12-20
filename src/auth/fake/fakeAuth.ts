/**
 * Local phase: sign-in always succeeds as the configured user (docs/spec.md §4).
 * The signed-in flag is kept in storage so a reload stays signed in, like the real thing.
 */
import type { Role, UserId } from '@/domain/types';
import type { AuthService, Session } from '../types';

export const FAKE_SESSION_KEY = 'sld.fake-session';

interface FakeAuthOptions {
  readonly userId: string;
  readonly role: Role;
  readonly storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
}

export function createFakeAuth({
  userId,
  role,
  storage = localStorage,
}: FakeAuthOptions): AuthService {
  const session: Session = { userId: userId as UserId, role };

  return {
    getSession: () => Promise.resolve(storage.getItem(FAKE_SESSION_KEY) ? session : null),
    signIn: () => {
      storage.setItem(FAKE_SESSION_KEY, '1');
      return Promise.resolve(session);
    },
    signOut: () => {
      storage.removeItem(FAKE_SESSION_KEY);
      return Promise.resolve();
    },
  };
}
