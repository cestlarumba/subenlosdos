import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
  // Every auth operation takes a ticket; only the latest one may update state, so a slow
  // session restore can't overwrite a sign-in/out that happened meanwhile.
  const latest = useRef(0);

  useEffect(() => {
    const ticket = ++latest.current;
    auth.getSession().then(
      (session) => {
        if (ticket === latest.current) {
          setState(session ? { status: 'signed-in', session } : { status: 'signed-out' });
        }
      },
      () => {
        // Restore failed (storage blocked, network): treat as signed out rather than spin.
        if (ticket === latest.current) setState({ status: 'signed-out' });
      },
    );
    return () => {
      latest.current += 1;
    };
  }, [auth]);

  // A session that ends elsewhere (another tab, expired) sends the app back to the login.
  useEffect(
    () =>
      auth.onSignedOut?.(() => {
        latest.current += 1;
        setState({ status: 'signed-out' });
      }),
    [auth],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      signIn: async (method) => {
        const ticket = ++latest.current;
        const session = await auth.signIn(method);
        if (ticket === latest.current) setState({ status: 'signed-in', session });
      },
      signOut: async () => {
        const ticket = ++latest.current;
        await auth.signOut();
        if (ticket === latest.current) setState({ status: 'signed-out' });
      },
    }),
    [auth, state],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
