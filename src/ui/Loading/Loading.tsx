import { cx } from '../cx';
import styles from './Loading.module.css';

interface LoadingProps {
  /** What is loading, in the club's voice («Abriendo el libro de actas…»). */
  readonly message: string;
  /** Fill the screen (session check) instead of sitting in the page flow. */
  readonly fullScreen?: boolean;
}

/**
 * Shared loading state (#41): a padel ball bouncing on the court line, then the message.
 * It fades in after a short delay so fast loads don't flash, and holds still when the user
 * prefers reduced motion. The message is what screen readers announce.
 */
export function Loading({ message, fullScreen = false }: LoadingProps) {
  return (
    <div className={cx(styles.loading, fullScreen && styles.fullScreen)} role="status">
      <svg className={styles.court} viewBox="0 0 48 40" aria-hidden="true">
        <g className={styles.ball}>
          <circle cx="24" cy="10" r="7" className={styles.ballFill} />
          <path d="M18.5 6.5 Q24 10 18.5 13.5 M29.5 6.5 Q24 10 29.5 13.5" className={styles.seam} />
        </g>
        <ellipse cx="24" cy="38.5" rx="7" ry="1.6" className={styles.shadow} />
        <line x1="6" y1="38.5" x2="42" y2="38.5" className={styles.line} />
      </svg>
      <p className={styles.message}>{message}</p>
    </div>
  );
}
