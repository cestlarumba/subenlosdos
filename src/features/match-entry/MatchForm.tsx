import { useMemo, useReducer, useState } from 'react';
import { useSearchParams } from 'react-router';
import { matchHref, QUERY, ROUTES } from '@/config/routes';
import { MATCH_FORMATS } from '@/config/rules';
import { copy } from '@/copy/es';
import { formatShortDate } from '@/copy/format';
import { newSaveKey, useRepositories, type Saved } from '@/data';
import { pendingDraws } from '@/domain/draw';
import { labelsById } from '@/domain/labels';
import type { Clause, Draw, Match, MatchId, Place, Player, PlayerId, Team } from '@/domain/types';
import { Button, ButtonLink } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { LineupPicker } from '@/features/lineup/LineupPicker';
import { PageHeader } from '@/ui/PageHeader';
import { SealedNotice } from '@/ui/SealedNotice';
import {
  draftFromMatch,
  draftReducer,
  initialDraft,
  missingFields,
  pairingOf,
  toNewMatch,
  verdictFor,
  type DraftAction,
  type MatchDraft,
} from './draft';
import { ScoreCard } from './ScoreCard';
import styles from './MatchForm.module.css';

export interface FormData {
  readonly players: readonly Player[];
  readonly matches: readonly Match[];
  readonly places: readonly Place[];
  readonly clauses: readonly Clause[];
  readonly draws: readonly Draw[];
}

const nextMatchNumber = (matches: readonly Match[]) =>
  Math.max(0, ...matches.map((m) => m.number)) + 1;

type SaveState =
  | { readonly status: 'editing' | 'saving' | 'failed' }
  | { readonly status: 'saved'; readonly saved: Saved<MatchId> };

/** Levantar acta's words, or Corregir acta's when an existing acta is edited. */
const wordsFor = (editing: boolean) => {
  const { matchEntry: m } = copy;
  return editing
    ? {
        title: copy.pages.editMatch.title,
        save: m.edit.save,
        saving: m.edit.saving,
        saved: m.edit.saved,
        savedNote: m.edit.savedNote,
      }
    : {
        title: copy.pages.newMatch.title,
        save: m.save,
        saving: m.saving,
        saved: m.saved,
        savedNote: m.savedNote,
      };
};

function MatchSaved({ saved, editing }: { saved: Saved<MatchId>; editing: boolean }) {
  const words = wordsFor(editing);
  return (
    <SealedNotice title={words.saved(saved.number)} note={words.savedNote}>
      <ButtonLink to={matchHref(saved.id)} large>
        {copy.matchEntry.viewSaved}
      </ButtonLink>
      <ButtonLink to={ROUTES.home} variant="secondary">
        {copy.nav.home}
      </ButtonLink>
    </SealedNotice>
  );
}

/**
 * Levantar acta, or Corregir acta with `editing`: the same form, prefilled, saving over the
 * existing acta (its number stays). A draw's pairs stay locked either way.
 */
export function MatchForm({
  players,
  matches,
  places,
  clauses,
  draws,
  editing = null,
}: FormData & { readonly editing?: Match | null }) {
  const words = wordsFor(editing !== null);
  const repositories = useRepositories();
  const [save, setSave] = useState<SaveState>({ status: 'editing' });
  // One key per draft: a retry after a lost reply can't save the acta twice. If the admin
  // edits after a failure, it's a different acta: new key, so the edit isn't swallowed.
  const [saveKey, setSaveKey] = useState(newSaveKey);
  const [params] = useSearchParams();
  const pending = useMemo(() => pendingDraws(draws, matches), [draws, matches]);
  const [draft, dispatchDraft] = useReducer(draftReducer, undefined, (): MatchDraft => {
    if (editing) return draftFromMatch(editing);
    const start = initialDraft(new Date());
    const draw = pending.find((d) => d.id === params.get(QUERY.draw));
    return draw ? draftReducer(start, { type: 'useDraw', draw }) : start;
  });
  // Any edit clears a failed save's message, so the form says again what is missing.
  const dispatch = (action: DraftAction) => {
    if (save.status === 'failed') {
      setSave({ status: 'editing' });
      setSaveKey(newSaveKey());
    }
    dispatchDraft(action);
  };
  const [number] = useState(() => editing?.number ?? nextMatchNumber(matches));

  const names = useMemo(() => labelsById(players), [players]);
  const pairing = pairingOf(draft);
  const verdict = verdictFor(draft, pairing, names);
  const missing = missingFields(draft, pairing, verdict);
  const name = (id: PlayerId) => names.get(id) ?? copy.teams.unknownPlayer;
  const teamName = (team: Team | undefined) =>
    team ? copy.teams.pair(name(team[0]), name(team[1])) : copy.matchEntry.pendingTeam;

  const newMatch = missing.length === 0 ? toNewMatch(draft) : null;
  const saving = save.status === 'saving';

  const submit = async () => {
    if (!newMatch || saving) return;
    setSave({ status: 'saving' });
    try {
      const saved = editing
        ? await repositories.matches.update(editing.id, newMatch)
        : await repositories.matches.create(newMatch, saveKey);
      setSave({ status: 'saved', saved });
    } catch {
      setSave({ status: 'failed' });
    }
  };

  if (save.status === 'saved') return <MatchSaved saved={save.saved} editing={editing !== null} />;

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <PageHeader
        eyebrow={copy.matchEntry.eyebrow(number, formatShortDate(draft.playedAt))}
        title={words.title}
      />

      {!editing && pending.length > 0 && (
        <div role="group" aria-label={copy.matchEntry.originLabel} className={styles.chips}>
          <Chip
            pressed={draft.drawId === null}
            onClick={() => {
              dispatch({ type: 'manual' });
            }}
          >
            {copy.matchEntry.manual}
          </Chip>
          {pending.map((d) => (
            <Chip
              key={d.id}
              pressed={draft.drawId === d.id}
              onClick={() => {
                dispatch({ type: 'useDraw', draw: d });
              }}
            >
              {copy.matchEntry.fromDraw(d.number)}
            </Chip>
          ))}
        </div>
      )}

      <section aria-label={copy.matchEntry.teamsLabel} className={styles.field}>
        <LineupPicker
          players={players}
          lineup={draft.lineup}
          showSides={false}
          disabled={draft.drawId !== null}
          onAssign={(slot, player) => {
            dispatch({ type: 'assign', slot, player });
          }}
        />
        <p className={styles.hint}>
          {draft.drawId ? copy.matchEntry.teamsLocked : copy.matchEntry.teamsHint}
        </p>
      </section>

      <ScoreCard
        teamNames={{ A: teamName(pairing?.teamA), B: teamName(pairing?.teamB) }}
        sets={draft.sets}
        format={draft.format}
        dispatch={dispatch}
      />

      <div className={styles.verdict} role="status" aria-labelledby="verdict-label">
        <span id="verdict-label">{copy.matchEntry.resultLabel}</span>
        <strong>{verdict.text}</strong>
      </div>

      <div role="group" aria-label={copy.matchEntry.formatLabel} className={styles.field}>
        <span className={styles.label}>{copy.matchEntry.formatLabel}</span>
        <div className={styles.chips}>
          {MATCH_FORMATS.map((format) => (
            <Chip
              key={format}
              pressed={draft.format === format}
              onClick={() => {
                dispatch({ type: 'format', format });
              }}
            >
              {copy.matchEntry.formats[format]}
            </Chip>
          ))}
        </div>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>{copy.matchEntry.playedAt}</span>
        <input
          type="datetime-local"
          className={styles.input}
          value={draft.playedAt}
          onChange={(e) => {
            dispatch({ type: 'playedAt', value: e.target.value });
          }}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>{copy.matchEntry.place}</span>
        <select
          className={styles.input}
          value={draft.placeId ?? ''}
          onChange={(e) => {
            const place = places.find((p) => p.id === e.target.value);
            dispatch({ type: 'place', id: place?.id ?? null });
          }}
        >
          <option value="">{copy.matchEntry.placePrompt}</option>
          {places
            // An acta being corrected keeps its place even if it has since been retired.
            .filter((p) => p.active || p.id === draft.placeId)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>{copy.matchEntry.clause}</span>
        <select
          className={styles.input}
          value={draft.clauseId ?? ''}
          onChange={(e) => {
            const clause = clauses.find((c) => c.id === e.target.value);
            dispatch({ type: 'clause', id: clause?.id ?? null });
          }}
        >
          <option value="">{copy.draw.noClause}</option>
          {clauses
            .filter((c) => c.active || c.id === draft.clauseId)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>{copy.matchEntry.note}</span>
        <textarea
          rows={2}
          className={styles.input}
          placeholder={copy.matchEntry.notePlaceholder}
          value={draft.note}
          onChange={(e) => {
            dispatch({ type: 'note', value: e.target.value });
          }}
        />
      </label>

      <div className={styles.actions}>
        <Button
          type="submit"
          className={styles.save}
          disabled={!newMatch || saving}
          aria-describedby="save-status"
        >
          {saving ? words.saving : words.save}
        </Button>
        {save.status === 'failed' ? (
          <p id="save-status" className={styles.error} role="alert">
            {copy.matchEntry.saveError}
          </p>
        ) : (
          <p id="save-status" className={styles.hint}>
            {missing.length > 0
              ? copy.matchEntry.missingList(missing.map((m) => copy.matchEntry.missing[m]))
              : copy.matchEntry.ready}
          </p>
        )}
      </div>
    </form>
  );
}
