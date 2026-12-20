import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { appConfig } from '@/config/app';
import { AuthContext, type AuthContextValue, type SessionState } from './AuthContext';
import { createAuth } from './createAuth';
import type { AuthService } from './types';

interface AuthProviderProps {
  children: ReactNode;
  /** Inject an auth service (tests); defaults to the configured one. */
  service?: AuthService;
}

export function AuthProvider({ children, service }: AuthProviderProps) {
  const auth = useMemo(() => service ?? createAuth(appConfig.dataSource), [service]);
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  useEffect(() => {
    let current = true;
    void auth.getSession().then((session) => {
      if (current) setState(session ? { status: 'signed-in', session } : { status: 'signed-out' });
    });
    return () => {
      current = false;
    };
  }, [auth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      signIn: async () => {
        const session = await auth.signIn();
        setState({ status: 'signed-in', session });
      },
      signOut: async () => {
        await auth.signOut();
        setState({ status: 'signed-out' });
      },
    }),
    [auth, state],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
