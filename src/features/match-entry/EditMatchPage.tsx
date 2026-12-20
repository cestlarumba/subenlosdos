import { useParams } from 'react-router';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { ButtonLink } from '@/ui/Button';
import { Loading } from '@/ui/Loading';
import { MatchForm } from './MatchForm';
import { useMatchFormData } from './useMatchFormData';
import styles from './MatchForm.module.css';

/** Corregir acta: the acta form, prefilled from the acta in the URL. Admin only (route guard). */
export function EditMatchPage() {
  const { id } = useParams();
  const data = useMatchFormData();
  if (data.status === 'loading') return <Loading message={copy.matchEntry.loading} />;
  if (data.status === 'error') {
    return (
      <p className={styles.message} role="alert">
        {copy.matchEntry.loadError}
      </p>
    );
  }
  const match = data.data.matches.find((m) => m.id === id);
  if (!match) {
    return (
      <div className={styles.form}>
        <p className={styles.message} role="alert">
          {copy.matchEntry.edit.notFound}
        </p>
        <ButtonLink to={ROUTES.matches} variant="secondary">
          {copy.nav.matches}
        </ButtonLink>
      </div>
    );
  }
  // Keyed: opening another acta starts a fresh form.
  return <MatchForm key={match.id} {...data.data} editing={match} />;
}
