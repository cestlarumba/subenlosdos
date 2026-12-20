import { buildInfo } from '@/config/build';
import { copy } from '@/copy/es';
import { useMatches } from '@/data';
import { Emblem } from '@/ui/Emblem';
import { UpdatePrompt } from './pwa/UpdatePrompt';
import styles from './App.module.css';

/** Placeholder home until the app shell (#8) lands. */
export function App() {
  const matches = useMatches();
  return (
    <main className={styles.page}>
      <Emblem size={200} />
      <h1 className={styles.title}>{copy.placeholder.title}</h1>
      <p className={styles.eyebrow}>{copy.common.privateClub}</p>
      <p className={styles.body}>{bookSummary(matches)}</p>
      <footer className={styles.footer}>
        <p className={styles.established}>{copy.common.established}</p>
        <p className={styles.build}>{copy.build.label(buildInfo.stamp)}</p>
      </footer>
      <UpdatePrompt />
    </main>
  );
}

function bookSummary(matches: ReturnType<typeof useMatches>): string {
  switch (matches.status) {
    case 'loading':
      return copy.placeholder.loading;
    case 'error':
      return copy.placeholder.loadError;
    case 'ready':
      return matches.data.length === 0
        ? copy.placeholder.body
        : copy.placeholder.matchCount(matches.data.length);
  }
}
