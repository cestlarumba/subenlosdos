import { useRegisterSW } from 'virtual:pwa-register/react';
import { copy } from '@/copy/es';
import { Button } from '@/ui/Button';
import styles from './UpdatePrompt.module.css';

/**
 * Registers the service worker and asks before switching to a new build,
 * so nobody is silently stuck on a stale version (docs/decisions.md).
 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className={styles.toast} role="status">
      <p className={styles.message}>{copy.pwa.updateAvailable}</p>
      <div className={styles.actions}>
        <Button
          variant="quiet"
          onClick={() => {
            setNeedRefresh(false);
          }}
        >
          {copy.pwa.dismiss}
        </Button>
        <Button onClick={() => void updateServiceWorker(true)}>{copy.pwa.updateAction}</Button>
      </div>
    </div>
  );
}
