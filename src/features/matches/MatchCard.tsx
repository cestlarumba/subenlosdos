import { copy } from '@/copy/es';
import { Card } from '@/ui/Card';
import { cx } from '@/ui/cx';
import { Pill } from '@/ui/Pill';
import type { MatchView, TeamRow } from './matchView';
import styles from './MatchCard.module.css';

function ScoreLine({ row }: { row: TeamRow }) {
  return (
    <div className={cx(styles.row, row.won && styles.winnerRow)}>
      <span className={styles.dot} />
      <span className={styles.names}>{row.names}</span>
      {row.cells.map((cell, i) => (
        <span key={i} className={cx(styles.cell, cell.wonSet && styles.setWon)}>
          {cell.games}
          {cell.tiebreakPoints !== null && (
            <sup className={styles.tiebreak} title={copy.matches.tiebreakLabel}>
              {cell.tiebreakPoints}
            </sup>
          )}
        </span>
      ))}
    </div>
  );
}

export function MatchCard({ view }: { view: MatchView }) {
  const [top, bottom] = view.rows;
  return (
    <Card
      as="article"
      id={view.id}
      tabIndex={-1}
      className={styles.card}
      aria-labelledby={`${view.id}-title`}
    >
      <header className={styles.header}>
        <h2 id={`${view.id}-title`} className={styles.title}>
          {view.title}
        </h2>
        <span className={styles.date}>{view.when}</span>
      </header>
      <p className={styles.place}>{view.place}</p>

      <p className="visually-hidden">{view.spoken}</p>
      <div className={styles.scores} aria-hidden="true">
        <ScoreLine row={top} />
        <ScoreLine row={bottom} />
      </div>

      {(view.clause ?? view.note) && (
        <footer className={styles.extra}>
          {view.clause && <Pill>{view.clause}</Pill>}
          {view.note && <p className={styles.note}>{view.note}</p>}
        </footer>
      )}
    </Card>
  );
}
