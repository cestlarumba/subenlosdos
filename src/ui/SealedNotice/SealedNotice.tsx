import type { ReactNode } from 'react';
import { Seal } from '../Seal';
import styles from './SealedNotice.module.css';

interface SealedNoticeProps {
  /** «Acta nº 7 levantada», «Decreto nº 4 aceptado». */
  readonly title: string;
  readonly note: string;
  /** Where to go next (ButtonLinks). */
  readonly children: ReactNode;
}

/** The confirmation after saving: the club's seal, what was recorded, and where to go next. */
export function SealedNotice({ title, note, children }: SealedNoticeProps) {
  return (
    <section className={styles.notice} role="status" aria-labelledby="sealed-title">
      <Seal size={112} />
      <h2 id="sealed-title" className={styles.title}>
        {title}
      </h2>
      <p className={styles.note}>{note}</p>
      <div className={styles.actions}>{children}</div>
    </section>
  );
}
