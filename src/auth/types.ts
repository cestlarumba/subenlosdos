/**
 * The auth contract. The fake adapter implements it now; Supabase Auth (Google) later.
 */
import type { Role, UserId } from '@/domain/types';

export interface Session {
  readonly userId: UserId;
  readonly role: Role;
}

export interface AuthService {
  /** The current session, if any (e.g. restored after a reload). */
  getSession(): Promise<Session | null>;
  signIn(): Promise<Session>;
  signOut(): Promise<void>;
}
