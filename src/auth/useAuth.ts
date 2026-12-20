import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function useAuth(): AuthContextValue {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>');
  return auth;
}

/** True when the signed-in user may create/edit/delete matches. */
export function useIsAdmin(): boolean {
  const { state } = useAuth();
  return state.status === 'signed-in' && state.session.role === 'admin';
}
