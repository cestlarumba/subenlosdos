import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth, type SignInMethod } from '@/auth';
import { appConfig, type DevLogin } from '@/config/app';
import { buildInfo } from '@/config/build';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { Button } from '@/ui/Button';
import { Emblem } from '@/ui/Emblem';
import styles from './LoginPage.module.css';

function returnPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (typeof from === 'string' && !from.startsWith(ROUTES.login)) return from;
  }
  return ROUTES.home;
}

interface LoginPageProps {
  /** Local database: one button per seeded login. Defaults to the configured ones. */
  readonly devLogins?: { readonly password: string; readonly users: readonly DevLogin[] } | null;
}

export function LoginPage({ devLogins = appConfig.devLogins }: LoginPageProps) {
  const { state, signIn } = useAuth();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const target = returnPath(location.state);

  if (state.status === 'signed-in') return <Navigate to={target} replace />;

  const handleSignIn = async (method?: SignInMethod) => {
    setPending(true);
    setFailed(false);
    try {
      // On success the auth state flips to signed-in and the <Navigate> above redirects.
      await signIn(method);
    } catch {
      setFailed(true);
      setPending(false);
    }
  };

  return (
    <main className={styles.page}>
      <Emblem size={240} />
      <h1 className={styles.title}>{copy.common.clubName}</h1>
      <p className={styles.eyebrow}>{copy.common.privateClub}</p>

      <div className={styles.actions}>
        {devLogins ? (
          <>
            {devLogins.users.map(({ name, email }) => (
              <Button
                key={email}
                className={styles.signIn}
                onClick={() =>
                  void handleSignIn({ kind: 'password', email, password: devLogins.password })
                }
                disabled={pending || state.status === 'loading'}
              >
                {copy.login.devAs(name)}
              </Button>
            ))}
            <p className={styles.note}>{copy.login.devNote}</p>
          </>
        ) : (
          <Button
            className={styles.signIn}
            onClick={() => void handleSignIn()}
            disabled={pending || state.status === 'loading'}
          >
            {pending ? copy.login.signingIn : copy.login.signIn}
          </Button>
        )}
        {failed && (
          <p className={styles.error} role="alert">
            {copy.login.signInError}
          </p>
        )}
        <p className={styles.note}>{copy.login.membersOnly}</p>
      </div>

      <footer className={styles.footer}>
        <p className={styles.established}>{copy.common.established}</p>
        <p className={styles.build}>{copy.build.label(buildInfo.stamp)}</p>
      </footer>
    </main>
  );
}
