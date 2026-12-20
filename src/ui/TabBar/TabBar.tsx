import type { ComponentType } from 'react';
import { NavLink } from 'react-router';
import { cx } from '../cx';
import styles from './TabBar.module.css';

export interface TabBarItem {
  readonly to: string;
  readonly label: string;
  readonly icon: ComponentType<{ size?: number }>;
  /** Only active on an exact URL match (needed for the root route). */
  readonly end?: boolean;
}

interface TabBarProps {
  items: readonly TabBarItem[];
  label: string;
}

/** Bottom navigation. NavLink sets aria-current="page" on the active tab. */
export function TabBar({ items, label }: TabBarProps) {
  return (
    <nav className={styles.bar} aria-label={label} data-tab-bar>
      <ul className={styles.list} style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map(({ to, label: itemLabel, icon: Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end ?? false} className={cx(styles.link)}>
              <Icon />
              <span>{itemLabel}</span>
              <span className={styles.indicator} aria-hidden="true" />
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
