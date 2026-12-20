import { copy } from '@/copy/es';
import { useMatches, type Resource } from '@/data';
import type { Match } from '@/domain/types';
import { PageHeader } from '@/ui/PageHeader';
import { PagePlaceholder } from '@/ui/PagePlaceholder';
import styles from './HomePage.module.css';

function bookSummary(matches: Resource<readonly Match[]>): string {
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

export function HomePage() {
  const matches = useMatches();
  return (
    <>
      <PageHeader eyebrow={copy.pages.home.eyebrow} title={copy.pages.home.title} />
      <p className={styles.summary} role={matches.status === 'error' ? 'alert' : undefined}>
        {bookSummary(matches)}
      </p>
      <PagePlaceholder message={copy.pages.comingSoon} />
    </>
  );
}
