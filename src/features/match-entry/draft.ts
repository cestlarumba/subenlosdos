/**
 * Levantar acta's form state as a pure reducer (docs/spec.md §4), so every rule is tested
 * without rendering: teams from a draw or picked by hand, sets, format, verdict.
 */
import { SCORE_ENTRY, SCORING, type MatchFormat } from '@/config/rules';
import { copy } from '@/copy/es';
import type { NewMatch } from '@/data';
import type { Pairing } from '@/domain/draw';
import {
  assignSlot,
  EMPTY_LINEUP,
  lineupFromDraw,
  lineupPairing,
  type Lineup,
  type Slot,
} from '@/domain/lineup';
import type { Labels } from '@/domain/labels';
import { isSuperTiebreakSet, matchResult } from '@/domain/scoring';
import type { ClauseId, Draw, DrawId, Match, PlaceId, PlayerId, SetScore } from '@/domain/types';

/** One set as typed: games (or super tie-break points), plus optional tie-break points. */
export interface SetDraft {
  readonly a: number;
  readonly b: number;
  readonly tiebreakA: number | null;
  readonly tiebreakB: number | null;
}

export interface MatchDraft {
  /** The pending draw this acta settles, or null for a manual add. */
  readonly drawId: DrawId | null;
  /** Who plays in which pair (four explicit slots). */
  readonly lineup: Lineup;
  /** Local `YYYY-MM-DDTHH:mm`, as the datetime-local input gives it. */
  readonly playedAt: string;
  readonly placeId: PlaceId | null;
  readonly format: MatchFormat;
  readonly sets: readonly SetDraft[];
  readonly clauseId: ClauseId | null;
  readonly note: string;
}

export type Side = 'A' | 'B';

export type DraftAction =
  | { type: 'useDraw'; draw: Draw }
  | { type: 'manual' }
  | { type: 'assign'; slot: Slot; player: PlayerId | null }
  | { type: 'playedAt'; value: string }
  | { type: 'place'; id: PlaceId | null }
  | { type: 'format'; format: MatchFormat }
  | { type: 'games'; set: number; side: Side; value: number }
  | { type: 'tiebreak'; set: number; side: Side; value: number | null }
  | { type: 'toggleThirdSet' }
  | { type: 'clause'; id: ClauseId | null }
  | { type: 'note'; value: string };

const EMPTY_SET: SetDraft = { a: 0, b: 0, tiebreakA: null, tiebreakB: null };
const DECIDER_INDEX = SCORING.setsToWin * 2 - 2;
const pad = (n: number) => String(n).padStart(2, '0');

/** `YYYY-MM-DDTHH:mm` in local time. */
export function toLocalDateTime(date: Date): string {
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function initialDraft(now: Date): MatchDraft {
  return {
    drawId: null,
    lineup: EMPTY_LINEUP,
    playedAt: toLocalDateTime(now),
    placeId: null,
    format: SCORING.defaultFormat,
    sets: Array.from({ length: SCORE_ENTRY.initialSets }, () => EMPTY_SET),
    clauseId: null,
    note: '',
  };
}

/** An existing acta as a draft, to correct it (the inverse of `toNewMatch`). */
export function draftFromMatch(match: Match): MatchDraft {
  const [driveA, backhandA] = match.teamA;
  const [driveB, backhandB] = match.teamB;
  return {
    drawId: match.drawId,
    lineup: { driveA, backhandA, driveB, backhandB },
    playedAt: match.playedAt,
    placeId: match.placeId,
    format: match.format,
    sets: match.sets.map((s, i) =>
      isSuperTiebreakSet(i, match.format)
        ? {
            a: s.tiebreak?.pointsA ?? 0,
            b: s.tiebreak?.pointsB ?? 0,
            tiebreakA: null,
            tiebreakB: null,
          }
        : {
            a: s.gamesA,
            b: s.gamesB,
            tiebreakA: s.tiebreak?.pointsA ?? null,
            tiebreakB: s.tiebreak?.pointsB ?? null,
          },
    ),
    clauseId: match.clauseId,
    note: match.note ?? '',
  };
}

const clamp = (value: number, max: number) => Math.min(Math.max(Math.round(value), 0), max);

/** Highest value a set's main stepper may reach: games, or points in a super tie-break. */
export const maxFor = (index: number, format: MatchFormat): number =>
  isSuperTiebreakSet(index, format) ? SCORE_ENTRY.maxPoints : SCORE_ENTRY.maxGames;

function updateSet(draft: MatchDraft, index: number, change: Partial<SetDraft>): MatchDraft {
  return { ...draft, sets: draft.sets.map((s, i) => (i === index ? { ...s, ...change } : s)) };
}

export function draftReducer(draft: MatchDraft, action: DraftAction): MatchDraft {
  switch (action.type) {
    case 'useDraw':
      return {
        ...draft,
        drawId: action.draw.id,
        lineup: lineupFromDraw(action.draw),
        clauseId: action.draw.extras?.clauseId ?? null,
      };
    case 'manual':
      return { ...draft, drawId: null };
    case 'assign':
      // A draw fixes the pairs; switch to a manual add to change them.
      return draft.drawId
        ? draft
        : { ...draft, lineup: assignSlot(draft.lineup, action.slot, action.player) };
    case 'playedAt':
      return { ...draft, playedAt: action.value };
    case 'place':
      return { ...draft, placeId: action.id };
    case 'format':
      // The decider's numbers mean games in one format and points in the other: start it over.
      return {
        ...draft,
        format: action.format,
        sets: draft.sets.map((s, i) => (i === DECIDER_INDEX ? EMPTY_SET : s)),
      };
    case 'games': {
      const value = clamp(action.value, maxFor(action.set, draft.format));
      return updateSet(draft, action.set, action.side === 'A' ? { a: value } : { b: value });
    }
    case 'tiebreak': {
      const value = action.value === null ? null : clamp(action.value, SCORE_ENTRY.maxPoints);
      return updateSet(
        draft,
        action.set,
        action.side === 'A' ? { tiebreakA: value } : { tiebreakB: value },
      );
    }
    case 'toggleThirdSet':
      return {
        ...draft,
        sets:
          draft.sets.length > DECIDER_INDEX
            ? draft.sets.slice(0, DECIDER_INDEX)
            : [...draft.sets, EMPTY_SET],
      };
    case 'clause':
      return { ...draft, clauseId: action.id };
    case 'note':
      return { ...draft, note: action.value };
  }
}

/** True when a 7–6 / 6–7 set is typed, so tie-break points may be recorded. */
export const isTiebreakSet = ({ a, b }: SetDraft): boolean =>
  Math.max(a, b) === SCORING.gamesPerSet + 1 && Math.min(a, b) === SCORING.gamesPerSet;

/** The draft's sets as stored scores (a super tie-break decider becomes 1–0 + points). */
export function toSetScores(sets: readonly SetDraft[], format: MatchFormat): SetScore[] {
  return sets.map((s, i) => {
    if (isSuperTiebreakSet(i, format)) {
      return {
        gamesA: s.a > s.b ? 1 : 0,
        gamesB: s.b > s.a ? 1 : 0,
        tiebreak: { pointsA: s.a, pointsB: s.b },
      };
    }
    const tiebreak =
      isTiebreakSet(s) && s.tiebreakA !== null && s.tiebreakB !== null
        ? { pointsA: s.tiebreakA, pointsB: s.tiebreakB }
        : null;
    return { gamesA: s.a, gamesB: s.b, tiebreak };
  });
}

export const pairingOf = (draft: MatchDraft): Pairing | null => lineupPairing(draft.lineup);

export type Verdict =
  | { readonly kind: 'pending' | 'invalid' | 'needsThirdSet'; readonly text: string }
  | { readonly kind: 'won'; readonly text: string; readonly winner: Side };

/** The live «Resultado» line (docs/spec.md §4 Levantar acta). */
export function verdictFor(
  draft: MatchDraft,
  pairing: Pairing | null,
  names: Labels<PlayerId>,
): Verdict {
  const { verdict } = copy.matchEntry;
  if (draft.sets.some((s) => s.a === 0 && s.b === 0)) {
    return { kind: 'pending', text: verdict.pending };
  }
  const result = matchResult(toSetScores(draft.sets, draft.format), draft.format);
  if (result.status === 'invalid') return { kind: 'invalid', text: verdict.invalid };
  if (result.status === 'incomplete') {
    return draft.sets.length === SCORING.setsToWin
      ? { kind: 'needsThirdSet', text: verdict.needsThirdSet }
      : { kind: 'pending', text: verdict.pending };
  }
  const team = pairing && (result.winner === 'A' ? pairing.teamA : pairing.teamB);
  const name = (id: PlayerId) => names.get(id) ?? copy.teams.unknownPlayer;
  const winners = team
    ? copy.teams.pair(name(team[0]), name(team[1]))
    : copy.draw.pairs[result.winner];
  const [won, lost] =
    result.winner === 'A' ? [result.setsA, result.setsB] : [result.setsB, result.setsA];
  return { kind: 'won', winner: result.winner, text: verdict.won(winners, won, lost) };
}

export type MissingField = 'teams' | 'place' | 'playedAt' | 'score';

/** What still stops the acta from being saved, in form order. */
export function missingFields(
  draft: MatchDraft,
  pairing: Pairing | null,
  verdict: Verdict,
): MissingField[] {
  const missing: MissingField[] = [];
  if (!pairing) missing.push('teams');
  if (!draft.playedAt) missing.push('playedAt');
  if (!draft.placeId) missing.push('place');
  if (verdict.kind !== 'won') missing.push('score');
  return missing;
}

/** The acta to save, once teams and place are set (the verdict says whether it's valid). */
export function toNewMatch(draft: MatchDraft): NewMatch | null {
  const pairing = pairingOf(draft);
  if (!pairing || draft.placeId === null) return null;
  const note = draft.note.trim();
  return {
    playedAt: draft.playedAt,
    placeId: draft.placeId,
    format: draft.format,
    drawId: draft.drawId,
    teamA: pairing.teamA,
    teamB: pairing.teamB,
    sets: toSetScores(draft.sets, draft.format),
    clauseId: draft.clauseId,
    note: note === '' ? null : note,
  };
}
