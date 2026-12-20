/**
 * The auth contract. The fake adapter implements it now; Supabase Auth (Google) later.
 */
import type { Role, UserId } from '@/domain/types';

export interface Session {
  readonly userId: UserId;
  readonly role: Role;
}

/** How to sign in. Omitted: the default for the adapter (fake: always works; later Google). */
export interface SignInMethod {
  readonly kind: 'password';
  readonly email: string;
  readonly password: string;
}

export interface AuthService {
  /** The current session, if any (e.g. restored after a reload). */
  getSession(): Promise<Session | null>;
  signIn(method?: SignInMethod): Promise<Session>;
  signOut(): Promise<void>;
  /**
   * Calls `listener` when the session ends outside the app's own sign-out (another tab, expired
   * or revoked). Returns an unsubscribe function. Optional: the fake adapter never expires.
   */
  onSignedOut?(listener: () => void): () => void;
}
