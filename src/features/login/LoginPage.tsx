import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/auth';
import { buildInfo } from '@/config/build';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { Button } from '@/ui/Button';
import { Emblem } from '@/ui/Emblem';
import styles from './LoginPage.module.css';

function returnPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (typeof from === 'string' && from !== ROUTES.login) return from;
  }
  return ROUTES.home;
}

export function LoginPage() {
  const { state, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const target = returnPath(location.state);

  if (state.status === 'signed-in') return <Navigate to={target} replace />;

  const handleSignIn = async () => {
    setPending(true);
    setFailed(false);
    try {
      await signIn();
      void navigate(target, { replace: true });
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <main className={styles.page}>
      <Emblem size={240} />
      <h1 className={styles.title}>{copy.placeholder.title}</h1>
      <p className={styles.eyebrow}>{copy.common.privateClub}</p>

      <div className={styles.actions}>
        <Button
          className={styles.signIn}
          onClick={() => void handleSignIn()}
          disabled={pending || state.status === 'loading'}
        >
          {pending ? copy.login.signingIn : copy.login.signIn}
        </Button>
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
