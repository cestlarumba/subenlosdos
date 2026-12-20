import { copy } from '@/copy/es';
import { formatPercent, formatSigned } from '@/copy/format';
import type { StandingsRow } from '@/domain/stats';
import { cx } from '@/ui/cx';
import styles from './StandingsTable.module.css';

const { columns, columnLabels } = copy.standings;

function Streak({ row }: { row: StandingsRow }) {
  if (!row.streak) return <>{copy.standings.noStreak}</>;
  const { kind, length } = row.streak;
  return (
    <span className={cx(styles.streak, kind === 'win' ? styles.streakWin : styles.streakLoss)}>
      <span aria-hidden="true">{copy.standings.streak(kind, length)}</span>
      <span className="visually-hidden">{copy.standings.streakSpoken(kind, length)}</span>
    </span>
  );
}

/** Short visible header; the full name is what screen readers announce. */
function ColumnHeader({ short, full }: { short: string; full: string }) {
  return (
    <th scope="col">
      <span aria-hidden="true">{short}</span>
      <span className="visually-hidden">{full}</span>
    </th>
  );
}

/** Real <table> (design.md): screen readers get headers; digits are tabular. */
export function StandingsTable({ rows }: { rows: readonly StandingsRow[] }) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">{copy.standings.tableCaption}</caption>
        <thead>
          <tr>
            <ColumnHeader short={columns.position} full={columnLabels.position} />
            <th scope="col" className={styles.name}>
              {columns.player}
            </th>
            <ColumnHeader short={columns.winRate} full={columnLabels.winRate} />
            <ColumnHeader short={columns.record} full={columnLabels.record} />
            <ColumnHeader short={columns.sets} full={columnLabels.sets} />
            <ColumnHeader short={columns.games} full={columnLabels.games} />
            <ColumnHeader short={columns.streak} full={columnLabels.streak} />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.player.id}>
              <td className={styles.position}>{row.position}</td>
              <th scope="row" className={styles.name}>
                {row.player.name}
              </th>
              <td className={styles.strong}>{formatPercent(row.winRate)}</td>
              <td>{copy.standings.duoRecord(row.wins, row.losses)}</td>
              <td>{copy.standings.duoRecord(row.setsWon, row.setsLost)}</td>
              <td>{formatSigned(row.gamesDiff)}</td>
              <td>
                <Streak row={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
