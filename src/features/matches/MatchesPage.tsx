import { useEffect, useMemo } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useIsAdmin } from '@/auth';
import { ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import { formatLongDate } from '@/copy/format';
import { combineResources, useMatches, usePlayers } from '@/data';
import { byNewest, involves } from '@/domain/match';
import { recordFor } from '@/domain/stats';
import type { Match, Player } from '@/domain/types';
import { Chip } from '@/ui/Chip';
import { PlusIcon } from '@/ui/icons';
import { PageHeader } from '@/ui/PageHeader';
import { MatchCard } from './MatchCard';
import { namesById, toMatchView } from './matchView';
import styles from './MatchesPage.module.css';

/** Query parameter holding the filtered player id (shareable, survives reloads). */
export const PLAYER_PARAM = 'jugador';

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

function MatchList({
  players,
  matches,
}: {
  players: readonly Player[];
  matches: readonly Match[];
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
  const selected = players.find((p) => p.id === params.get(PLAYER_PARAM)) ?? null;

  const sorted = useMemo(() => [...matches].sort(byNewest), [matches]);
  const names = useMemo(() => namesById(players), [players]);
  const shown = selected ? sorted.filter((m) => involves(m, selected.id)) : sorted;

  const select = (player: Player | null) => {
    setParams(player ? { [PLAYER_PARAM]: player.id } : {}, { replace: true });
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
              <MatchCard view={toMatchView(m, names)} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export function MatchesPage() {
  const isAdmin = useIsAdmin();
  const data = combineResources(usePlayers(), useMatches());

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
      {data.status === 'loading' && (
        <p className={styles.message} role="status">
          {copy.matches.loading}
        </p>
      )}
      {data.status === 'error' && (
        <p className={styles.message} role="alert">
          {copy.matches.loadError}
        </p>
      )}
      {data.status === 'ready' && <MatchList players={data.data[0]} matches={data.data[1]} />}
    </>
  );
}
