import { cx } from '@/ui/cx';
import type { AwardView } from './awardView';
import styles from './AwardCard.module.css';

/** Tinted title pill, serif name, one-line reason (design.md `AwardCard`). */
export function AwardCard({ award }: { award: AwardView }) {
  return (
    <article className={styles.card}>
      <h3 className={cx(styles.title, award.tone === 'honour' ? styles.honour : styles.shame)}>
        {award.title}
      </h3>
      <p className={styles.who}>{award.who}</p>
      <p className={styles.reason}>{award.reason}</p>
    </article>
  );
}
