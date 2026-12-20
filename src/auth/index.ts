/** Public surface of auth. Features import from '@/auth', never from adapters. */
export type { AuthService, Session, SignInMethod } from './types';
export type { SessionState } from './AuthContext';
export { AuthProvider } from './AuthProvider';
export { useAuth, useIsAdmin } from './useAuth';
