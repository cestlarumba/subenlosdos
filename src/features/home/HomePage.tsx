import { type ReactNode, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useAuth, useIsAdmin } from '@/auth';
import { HOME } from '@/config/app';
import { QUERY, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { formatWeekdayDate } from '@/copy/format';
import { combineResources, useClauses, useDraws, useMatches, usePlaces, usePlayers } from '@/data';
import { pendingDraws } from '@/domain/draw';
import { labelsById } from '@/domain/labels';
import { byNewest } from '@/domain/match';
import { standings } from '@/domain/stats';
import type { Clause, Draw, Match, Place, Player } from '@/domain/types';
import { MatchCard } from '@/features/matches/MatchCard';
import { toMatchView } from '@/features/matches/matchView';
import { ButtonLink } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Emblem } from '@/ui/Emblem';
import { DiceIcon } from '@/ui/icons';
import { Pill } from '@/ui/Pill';
import { greetingName, toPendingDrawView, winkFor } from './homeView';
import { MiniTable } from './MiniTable';
import styles from './HomePage.module.css';

interface HomeData {
  readonly players: readonly Player[];
  readonly matches: readonly Match[];
  readonly places: readonly Place[];
  readonly clauses: readonly Clause[];
  readonly draws: readonly Draw[];
}

function Section({
  title,
  link,
  children,
}: {
  title: string;
  link?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <section className={styles.section} aria-label={title}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {link && (
          <Link to={link.to} className={styles.sectionLink}>
            {link.label}
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

function HomeBoard({ players, matches, places, clauses, draws }: HomeData) {
  const isAdmin = useIsAdmin();
  const labels = useMemo(
    () => ({
      players: labelsById(players),
      places: labelsById(places),
      clauses: labelsById(clauses),
    }),
    [players, places, clauses],
  );
  const latest = useMemo(() => [...matches].sort(byNewest)[0], [matches]);
  const table = useMemo(
    () => standings(players, matches).slice(0, HOME.tableRows),
    [players, matches],
  );
  const pending = useMemo(
    () =>
      pendingDraws(draws, matches).map((d) => toPendingDrawView(d, labels.players, labels.clauses)),
    [draws, matches, labels],
  );

  return (
    <>
      <p className={styles.summary}>
        {matches.length === 0 ? copy.home.empty : copy.home.summary(matches.length)}
      </p>

      <div className={styles.actions}>
        <ButtonLink to={ROUTES.draw} large>
          <DiceIcon />
          {copy.home.draw}
        </ButtonLink>
        {isAdmin && (
          <ButtonLink to={ROUTES.newMatch} variant="secondary">
            {copy.home.newMatch}
            <Pill>{copy.home.presidentBadge}</Pill>
          </ButtonLink>
        )}
      </div>

      {pending.map((p) => (
        <Card key={p.id} as="section" className={styles.pending} aria-label={p.title}>
          <h2 className={styles.sectionTitle}>{p.title}</h2>
          <p className={styles.pendingPairs}>{p.pairs}</p>
          {p.clause && <Pill>{p.clause}</Pill>}
          {isAdmin && (
            <Link
              to={`${ROUTES.newMatch}?${QUERY.draw}=${encodeURIComponent(p.id)}`}
              className={styles.sectionLink}
            >
              {copy.home.recordDraw}
            </Link>
          )}
        </Card>
      ))}

      {latest && (
        <Section
          title={copy.home.latest}
          link={{ to: `${ROUTES.matches}#${latest.id}`, label: copy.home.seeMatch }}
        >
          <MatchCard view={toMatchView(latest, labels)} />
        </Section>
      )}

      {table.length > 0 && (
        <Section title={copy.home.table} link={{ to: ROUTES.standings, label: copy.home.seeTable }}>
          <Card className={styles.tableCard}>
            <MiniTable rows={table} />
          </Card>
        </Section>
      )}
    </>
  );
}

export function HomePage() {
  const { state } = useAuth();
  const [today] = useState(() => new Date());
  const data = combineResources(usePlayers(), useMatches(), usePlaces(), useClauses(), useDraws());
  const players = data.status === 'ready' ? data.data[0] : [];
  const userId = state.status === 'signed-in' ? state.session.userId : null;

  return (
    <>
      <div className={styles.brand}>
        <Emblem size={HOME.emblemSize} decorative />
        <span className={styles.clubName}>{copy.common.clubName}</span>
      </div>

      <header className={styles.header}>
        <p className={styles.eyebrow}>{formatWeekdayDate(today)}</p>
        <h1 className={styles.greeting}>{copy.home.greeting(greetingName(userId, players))}</h1>
      </header>

      {data.status === 'loading' && (
        <p className={styles.message} role="status">
          {copy.home.loading}
        </p>
      )}
      {data.status === 'error' && (
        <p className={styles.message} role="alert">
          {copy.home.loadError}
        </p>
      )}
      {data.status === 'ready' && (
        <HomeBoard
          players={data.data[0]}
          matches={data.data[1]}
          places={data.data[2]}
          clauses={data.data[3]}
          draws={data.data[4]}
        />
      )}

      <p className={styles.wink}>{copy.home.wink(winkFor(today))}</p>
    </>
  );
}
