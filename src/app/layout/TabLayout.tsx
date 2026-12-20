import { Outlet } from 'react-router';
import { copy } from '@/copy/es';
import { TabBar } from '@/ui/TabBar';
import { NAV_ITEMS } from './navItems';
import styles from './Layout.module.css';

/** Screens reachable from the bottom tab bar. */
export function TabLayout() {
  return (
    <div className={styles.shell}>
      <main className={styles.content}>
        <Outlet />
      </main>
      <TabBar items={NAV_ITEMS} label={copy.nav.label} />
    </div>
  );
}
