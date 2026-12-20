import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useIsAdmin } from '@/auth';
import { editMatchHref, QUERY, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { formatLongDate } from '@/copy/format';
import {
  combineResources,
  useClauses,
  useMatches,
  usePlaces,
  usePlayers,
  useRepositories,
} from '@/data';
import { byNewest, involves } from '@/domain/match';
import { recordFor } from '@/domain/stats';
import type { Clause, Match, MatchId, Place, Player } from '@/domain/types';
import { ButtonLink } from '@/ui/Button';
import { ConfirmButton } from '@/ui/ConfirmButton';
import { Chip } from '@/ui/Chip';
import { PlusIcon } from '@/ui/icons';
import { Loading } from '@/ui/Loading';
import { PageHeader } from '@/ui/PageHeader';
import { MatchCard } from './MatchCard';
import { labelsById } from '@/domain/labels';
import { type MatchLabels, toMatchView } from './matchView';
import styles from './MatchesPage.module.css';

/** Element id from a URL hash; a malformed escape (e.g. `#%E0`) is used as written. */
function decodeHash(hash: string): string {
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function summary(all: readonly Match[], shown: readonly Match[], player: Player | null): string {
  if (!player) {
    const oldest = all.at(-1);
    return oldest ? copy.matches.summaryAll(all.length, formatLongDate(oldest.playedAt)) : '';
  }
  const { played, wins, losses } = recordFor(player.id, shown);
  return copy.matches.summaryPlayer(played, player.name, wins, losses);
}

/** The admin's controls under an acta: correct it, or annul it (two taps). */
function AdminActions({
  match,
  onRemove,
}: {
  match: Match;
  onRemove: (id: MatchId) => Promise<void>;
}) {
  return (
    <>
      <ButtonLink to={editMatchHref(match.id)} variant="secondary">
        {copy.matches.edit}
      </ButtonLink>
      <ConfirmButton
        labels={copy.matches.remove(match.number)}
        onConfirm={() => onRemove(match.id)}
      />
    </>
  );
}

function MatchList({
  players,
  matches,
  labels,
  onRemove,
}: {
  players: readonly Player[];
  matches: readonly Match[];
  labels: MatchLabels;
  /** Admin only: without it, cards have no controls. */
  onRemove: ((id: MatchId) => Promise<void>) | null;
}) {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();

  // Cards render after data loads, so the browser's own jump to #m-0006 has already missed.
  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeHash(hash));
    target?.scrollIntoView({ block: 'start' });
    target?.focus({ preventScroll: true });
  }, [hash]);
  const selected = players.find((p) => p.id === params.get(QUERY.player)) ?? null;

  const sorted = useMemo(() => [...matches].sort(byNewest), [matches]);
  const shown = selected ? sorted.filter((m) => involves(m, selected.id)) : sorted;

  const select = (player: Player | null) => {
    setParams(player ? { [QUERY.player]: player.id } : {}, { replace: true });
  };

  if (sorted.length === 0) return <p className={styles.message}>{copy.matches.empty}</p>;

  return (
    <>
      <div className={styles.filters}>
        <div role="group" aria-label={copy.matches.filterLabel} className={styles.chips}>
          <Chip
            pressed={!selected}
            onClick={() => {
              select(null);
            }}
          >
            {copy.matches.all}
          </Chip>
          {players.map((p) => (
            <Chip
              key={p.id}
              pressed={selected?.id === p.id}
              onClick={() => {
                select(p);
              }}
            >
              {p.name}
            </Chip>
          ))}
        </div>
        <p className={styles.summary} aria-live="polite">
          {summary(sorted, shown, selected)}
        </p>
      </div>

      {shown.length === 0 && selected ? (
        <p className={styles.message}>{copy.matches.emptyForPlayer(selected.name)}</p>
      ) : (
        <ol className={styles.list}>
          {shown.map((m) => (
            <li key={m.id}>
              <MatchCard
                view={toMatchView(m, labels)}
                actions={onRemove && <AdminActions match={m} onRemove={onRemove} />}
              />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function ReadyList({
  data: [players, matches, places, clauses],
}: {
  data: readonly [readonly Player[], readonly Match[], readonly Place[], readonly Clause[]];
}) {
  const labels = useMemo(
    () => ({
      players: labelsById(players),
      places: labelsById(places),
      clauses: labelsById(clauses),
    }),
    [players, places, clauses],
  );
  const isAdmin = useIsAdmin();
  const repositories = useRepositories();
  // Annulled actas leave the list at once (lists aren't reloaded after a write).
  const [removed, setRemoved] = useState<ReadonlySet<MatchId>>(new Set());
  const shown = useMemo(() => matches.filter((m) => !removed.has(m.id)), [matches, removed]);
  const remove = async (id: MatchId) => {
    await repositories.matches.remove(id);
    setRemoved((prev) => new Set(prev).add(id));
  };
  return (
    <MatchList
      players={players}
      matches={shown}
      labels={labels}
      onRemove={isAdmin ? remove : null}
    />
  );
}

export function MatchesPage() {
  const isAdmin = useIsAdmin();
  const data = combineResources(usePlayers(), useMatches(), usePlaces(), useClauses());

  return (
    <>
      <PageHeader
        eyebrow={copy.pages.matches.eyebrow}
        title={copy.pages.matches.title}
        action={
          isAdmin && (
            <Link to={ROUTES.newMatch} className={styles.add} aria-label={copy.matches.add}>
              <PlusIcon />
            </Link>
          )
        }
      />
      {data.status === 'loading' && <Loading message={copy.matches.loading} />}
      {data.status === 'error' && (
        <p className={styles.message} role="alert">
          {copy.matches.loadError}
        </p>
      )}
      {data.status === 'ready' && <ReadyList data={data.data} />}
    </>
  );
}
