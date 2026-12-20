import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth, useIsAdmin } from '@/auth';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import styles from './guards.module.css';

/** Members only. Signed-out visitors go to the login screen and come back afterwards. */
export function RequireAuth() {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') {
    return (
      <p className={styles.checking} role="status">
        {copy.session.checking}
      </p>
    );
  }
  if (state.status === 'signed-out') {
    const from = location.pathname + location.search + location.hash;
    return <Navigate to={ROUTES.login} replace state={{ from }} />;
  }
  return <Outlet />;
}

/** Admin-only screens; members are sent home (the UI also hides the entry points). */
export function RequireAdmin() {
  return useIsAdmin() ? <Outlet /> : <Navigate to={ROUTES.home} replace />;
}
