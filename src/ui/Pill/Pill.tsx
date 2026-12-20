import type { ReactNode } from 'react';
import styles from './Pill.module.css';

/** Small tinted label: clauses, badges, streaks. */
export function Pill({ children }: { children: ReactNode }) {
  return <span className={styles.pill}>{children}</span>;
}
