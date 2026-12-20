import { copy } from '@/copy/es';
import { formatPercent } from '@/copy/format';
import type { StandingsRow } from '@/domain/stats';
import styles from './HomePage.module.css';

const { columns, columnLabels } = copy.standings;

/** «La tabla» on Inicio: position, name, G–P, % for the top rows. */
export function MiniTable({ rows }: { rows: readonly StandingsRow[] }) {
  return (
    <table className={styles.table}>
      <caption className="visually-hidden">{copy.standings.tableCaption}</caption>
      <thead className="visually-hidden">
        <tr>
          <th scope="col">{columnLabels.position}</th>
          <th scope="col">{columns.player}</th>
          <th scope="col">{columnLabels.record}</th>
          <th scope="col">{columnLabels.winRate}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.player.id}>
            <td className={styles.position}>{row.position}</td>
            <th scope="row" className={styles.tableName}>
              {row.player.name}
            </th>
            <td className={styles.record}>{copy.standings.duoRecord(row.wins, row.losses)}</td>
            <td className={styles.rate}>{formatPercent(row.winRate)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
