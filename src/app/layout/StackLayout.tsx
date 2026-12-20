import { Link, Outlet } from 'react-router';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { BackIcon } from '@/ui/icons';
import styles from './Layout.module.css';

/**
 * Full-screen flows without the tab bar (e.g. Levantar acta). The installed iOS app has no
 * browser back button, so the way out is always on screen.
 */
export function StackLayout() {
  return (
    <div className={styles.shell}>
      <div className={styles.topBar}>
        <Link to={ROUTES.home} className={styles.back} aria-label={copy.nav.back}>
          <BackIcon />
        </Link>
      </div>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
