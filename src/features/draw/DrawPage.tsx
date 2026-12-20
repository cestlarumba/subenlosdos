import { useMemo, useState } from 'react';
import { useIsAdmin } from '@/auth';
import { PLAYERS_PER_MATCH } from '@/config/rules';
import { newMatchFromDraw, ROUTES } from '@/config/routes';
import { copy } from '@/copy/es';
import {
  combineResources,
  useClauses,
  useDraws,
  useMatches,
  usePlayers,
  newSaveKey,
  useRepositories,
  type Saved,
} from '@/data';
import { drawHistory, nextDrawNumber } from '@/domain/draw';
import { assignSlot } from '@/domain/lineup';
import { labelsById } from '@/domain/labels';
import { defaultRandom } from '@/domain/random';
import type { Clause, Draw, DrawId, Match, Player } from '@/domain/types';
import { Button, ButtonLink } from '@/ui/Button';
import { Loading } from '@/ui/Loading';
import { PageHeader } from '@/ui/PageHeader';
import { SealedNotice } from '@/ui/SealedNotice';
import { DecreeCard } from './DecreeCard';
import { toDecreeView } from './decreeView';
import { DrawControls } from './DrawControls';
import { decreeFor, initialSettings, modesFor, type DrawSettings } from './drawSettings';
import styles from './DrawPage.module.css';

interface BoardProps {
  readonly players: readonly Player[];
  readonly matches: readonly Match[];
  readonly clauses: readonly Clause[];
  readonly draws: readonly Draw[];
}

type AcceptState =
  | { readonly status: 'rolling' | 'accepting' | 'failed' }
  | { readonly status: 'accepted'; readonly saved: Saved<DrawId> };

function DrawAccepted({ saved }: { saved: Saved<DrawId> }) {
  return (
    <SealedNotice title={copy.draw.accepted(saved.number)} note={copy.draw.acceptedNote}>
      <ButtonLink to={newMatchFromDraw(saved.id)} large>
        {copy.home.recordDraw}
      </ButtonLink>
      <ButtonLink to={ROUTES.home} variant="secondary">
        {copy.nav.home}
      </ButtonLink>
    </SealedNotice>
  );
}

function DrawBoard({ players, matches, clauses, draws }: BoardProps) {
  const isAdmin = useIsAdmin();
  const repositories = useRepositories();
  const [accept, setAccept] = useState<AcceptState>({ status: 'rolling' });
  const data = useMemo(
    () => ({ players: players.map((p) => p.id), history: drawHistory(matches, draws), clauses }),
    [players, matches, draws, clauses],
  );
  const [today] = useState(() => new Date());
  const [settings, setSettings] = useState<DrawSettings>(initialSettings);
  const [decree, setDecree] = useState(() => decreeFor(initialSettings, data, defaultRandom));
  // One key per decree on screen: retrying it can't save it twice; a re-roll is a new decree.
  const [decreeKey, setDecreeKey] = useState(newSaveKey);

  const apply = (next: DrawSettings) => {
    setSettings(next);
    setDecree(decreeFor(next, data, defaultRandom));
    setDecreeKey(newSaveKey());
    setAccept({ status: 'rolling' });
  };

  const accepting = accept.status === 'accepting';
  // Only the decree on screen is saved; re-rolls are never stored (docs/spec.md §4).
  const acceptDecree = async () => {
    if (!decree || accepting) return;
    setAccept({ status: 'accepting' });
    try {
      setAccept({ status: 'accepted', saved: await repositories.draws.create(decree, decreeKey) });
    } catch {
      setAccept({ status: 'failed' });
    }
  };

  const view = useMemo(
    () =>
      decree &&
      toDecreeView(decree, {
        number: nextDrawNumber(draws),
        date: today,
        matches,
        players: labelsById(players),
        clauses: labelsById(clauses),
      }),
    [decree, draws, today, matches, players, clauses],
  );

  if (accept.status === 'accepted') return <DrawAccepted saved={accept.saved} />;

  return (
    <>
      <DrawControls
        settings={settings}
        modes={modesFor(isAdmin)}
        players={players}
        onMode={(mode) => {
          apply({ ...settings, mode });
        }}
        onExtras={(withExtras) => {
          apply({ ...settings, withExtras });
        }}
        onAssign={(slot, player) => {
          apply({ ...settings, lineup: assignSlot(settings.lineup, slot, player) });
        }}
      />

      {view ? (
        <>
          <DecreeCard view={view} />
          <p className={styles.note}>
            {copy.draw.playedLead} <strong>{view.timesPlayed}</strong>. {view.modeNote}
          </p>
        </>
      ) : (
        <p className={styles.message}>{copy.draw.manualIncomplete}</p>
      )}

      <div className={styles.actions}>
        {isAdmin && (
          <>
            <Button
              disabled={!decree || accepting}
              onClick={() => {
                void acceptDecree();
              }}
            >
              {accepting ? copy.draw.accepting : copy.draw.accept}
            </Button>
            {accept.status === 'failed' && (
              <p className={styles.error} role="alert">
                {copy.draw.acceptError}
              </p>
            )}
          </>
        )}
        <Button
          variant="secondary"
          disabled={!decree}
          onClick={() => {
            apply(settings);
          }}
        >
          {copy.draw.reroll}
        </Button>
      </div>
    </>
  );
}

export function DrawPage() {
  const data = combineResources(usePlayers(), useMatches(), useClauses(), useDraws());

  return (
    <>
      <PageHeader eyebrow={copy.pages.draw.eyebrow} title={copy.pages.draw.title} />
      {data.status === 'loading' && <Loading message={copy.draw.loading} />}
      {data.status === 'error' && (
        <p className={styles.message} role="alert">
          {copy.draw.loadError}
        </p>
      )}
      {data.status === 'ready' &&
        (data.data[0].length === PLAYERS_PER_MATCH ? (
          <DrawBoard
            players={data.data[0]}
            matches={data.data[1]}
            clauses={data.data[2]}
            draws={data.data[3]}
          />
        ) : (
          <p className={styles.message} role="alert">
            {copy.draw.needPlayers(PLAYERS_PER_MATCH, data.data[0].length)}
          </p>
        ))}
    </>
  );
}
