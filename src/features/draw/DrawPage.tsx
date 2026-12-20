import { useMemo, useState } from 'react';
import { useIsAdmin } from '@/auth';
import { PLAYERS_PER_MATCH } from '@/config/rules';
import { copy } from '@/copy/es';
import { combineResources, useClauses, useDraws, useMatches, usePlayers } from '@/data';
import { nextDrawNumber } from '@/domain/draw';
import { assignSlot } from '@/domain/lineup';
import { labelsById } from '@/domain/labels';
import { defaultRandom } from '@/domain/random';
import type { Clause, Draw, Match, Player } from '@/domain/types';
import { Button } from '@/ui/Button';
import { PageHeader } from '@/ui/PageHeader';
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

function DrawBoard({ players, matches, clauses, draws }: BoardProps) {
  const isAdmin = useIsAdmin();
  const data = useMemo(
    () => ({ players: players.map((p) => p.id), matches, clauses }),
    [players, matches, clauses],
  );
  const [today] = useState(() => new Date());
  const [settings, setSettings] = useState<DrawSettings>(initialSettings);
  const [decree, setDecree] = useState(() => decreeFor(initialSettings, data, defaultRandom));

  const apply = (next: DrawSettings) => {
    setSettings(next);
    setDecree(decreeFor(next, data, defaultRandom));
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
            <Button disabled aria-describedby="accept-soon">
              {copy.draw.accept}
            </Button>
            <p id="accept-soon" className={styles.hint}>
              {copy.draw.acceptSoon}
            </p>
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
      {data.status === 'loading' && (
        <p className={styles.message} role="status">
          {copy.draw.loading}
        </p>
      )}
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
