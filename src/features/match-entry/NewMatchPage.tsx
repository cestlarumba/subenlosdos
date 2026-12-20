import { copy } from '@/copy/es';
import { Loading } from '@/ui/Loading';
import { MatchForm } from './MatchForm';
import { useMatchFormData } from './useMatchFormData';
import styles from './MatchForm.module.css';

export function NewMatchPage() {
  const data = useMatchFormData();
  if (data.status === 'loading') return <Loading message={copy.matchEntry.loading} />;
  if (data.status === 'error') {
    return (
      <p className={styles.message} role="alert">
        {copy.matchEntry.loadError}
      </p>
    );
  }
  return <MatchForm {...data.data} />;
}
