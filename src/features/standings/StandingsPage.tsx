import { useMemo } from 'react';
import { copy } from '@/copy/es';
import { combineResources, useMatches, usePlayers } from '@/data';
import { computeAwards } from '@/domain/awards';
import { duoRecords, standings } from '@/domain/stats';
import type { Match, Player } from '@/domain/types';
import { PageHeader } from '@/ui/PageHeader';
import { AwardCard } from './AwardCard';
import { toAwardView } from './awardView';
import { DuoList } from './DuoList';
import { StandingsTable } from './StandingsTable';
import styles from './StandingsPage.module.css';

function Standings({
  players,
  matches,
}: {
  players: readonly Player[];
  matches: readonly Match[];
}) {
  const { rows, duos, awards } = useMemo(
    () => ({
      rows: standings(players, matches),
      duos: duoRecords(players, matches),
      awards: computeAwards(players, matches).map(toAwardView),
    }),
    [players, matches],
  );

  if (matches.length === 0) return <p className={styles.message}>{copy.standings.empty}</p>;

  return (
    <>
      <StandingsTable rows={rows} />

      <section className={styles.section} aria-labelledby="duos-title">
        <h2 id="duos-title" className={styles.sectionTitle}>
          {copy.standings.duosTitle}
        </h2>
        <DuoList duos={duos} />
      </section>

      {awards.length > 0 && (
        <section className={styles.section} aria-labelledby="awards-title">
          <h2 id="awards-title" className={styles.sectionTitle}>
            {copy.standings.awardsTitle}
          </h2>
          <div className={styles.awards}>
            {awards.map((award) => (
              <AwardCard key={award.id} award={award} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function StandingsPage() {
  const data = combineResources(usePlayers(), useMatches());
  return (
    <>
      <PageHeader eyebrow={copy.pages.standings.eyebrow} title={copy.pages.standings.title} />
      {data.status === 'loading' && (
        <p className={styles.message} role="status">
          {copy.standings.loading}
        </p>
      )}
      {data.status === 'error' && (
        <p className={styles.message} role="alert">
          {copy.standings.loadError}
        </p>
      )}
      {data.status === 'ready' && <Standings players={data.data[0]} matches={data.data[1]} />}
    </>
  );
}
