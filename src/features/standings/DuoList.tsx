import { copy } from '@/copy/es';
import { formatPercent } from '@/copy/format';
import type { DuoRecord } from '@/domain/stats';
import { duoName } from './labels';
import styles from './DuoList.module.css';

/** Every pair with a win-rate bar and record (design.md `DuoBar`). */
export function DuoList({ duos }: { duos: readonly DuoRecord[] }) {
  return (
    <ul className={styles.list}>
      {duos.map((duo) => {
        const name = duoName(duo);
        const unplayed = duo.played === 0;
        return (
          <li key={name} className={styles.item}>
            <span className={styles.name}>{name}</span>
            {unplayed ? (
              <span className={styles.unplayed}>{copy.standings.duoUnplayed}</span>
            ) : (
              <>
                <meter
                  className={styles.bar}
                  min={0}
                  max={1}
                  value={duo.winRate}
                  aria-label={`${name}: ${formatPercent(duo.winRate)}`}
                />
                <span className={styles.record}>
                  {copy.standings.duoRecord(duo.wins, duo.losses)}
                </span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
