import { MATCH_FORMATS } from '@/config/rules';
import { matchResult } from '@/domain/scoring';
import type {
  Clause,
  ClauseId,
  Draw,
  DrawId,
  Match,
  MatchId,
  Place,
  PlaceId,
  Player,
  PlayerId,
  SetScore,
  Team,
  Tiebreak,
} from '@/domain/types';
import {
  array,
  assertUnique,
  count,
  DataError,
  idsOf,
  isoTimestamp,
  list,
  localDateTime,
  nullable,
  object,
  oneOf,
  reference,
  teams,
  text,
} from './primitives';

export interface MatchRefs {
  readonly players: readonly Player[];
  readonly places: readonly Place[];
  readonly clauses: readonly Clause[];
  readonly draws: readonly Draw[];
}

function tiebreak(value: unknown, path: string): Tiebreak {
  const raw = object(value, path);
  return {
    pointsA: count(raw.pointsA, `${path}.pointsA`),
    pointsB: count(raw.pointsB, `${path}.pointsB`),
  };
}

function setScore(value: unknown, path: string): SetScore {
  const raw = object(value, path);
  return {
    gamesA: count(raw.gamesA, `${path}.gamesA`),
    gamesB: count(raw.gamesB, `${path}.gamesB`),
    tiebreak: nullable(raw.tiebreak, `${path}.tiebreak`, tiebreak),
  };
}

const samePair = (a: Team, b: Team) => a.every((id) => b.includes(id));

/** A match settling a draw must be played by the pairs the draw decreed. */
function assertMatchesDraw(draw: Draw, teamA: Team, teamB: Team, path: string): void {
  const same =
    (samePair(draw.teamA, teamA) && samePair(draw.teamB, teamB)) ||
    (samePair(draw.teamA, teamB) && samePair(draw.teamB, teamA));
  if (!same) throw new DataError(path, `pairs differ from draw "${draw.id}"`);
}

export function parseMatches(value: unknown, refs: MatchRefs, path = 'matches'): Match[] {
  const players = idsOf(refs.players);
  const places = idsOf(refs.places);
  const clauses = idsOf(refs.clauses);
  const drawIds = idsOf(refs.draws);
  const draws = new Map(refs.draws.map((d) => [d.id as string, d]));

  const matches = list(value, path, (raw, p): Match => {
    const [teamA, teamB] = teams(raw, p, players);
    const format = oneOf(raw.format, `${p}.format`, MATCH_FORMATS);
    const sets = array(raw.sets, `${p}.sets`).map((s, j) => setScore(s, `${p}.sets[${String(j)}]`));
    const result = matchResult(sets, format);
    if (result.status !== 'won') {
      const why = result.status === 'invalid' ? result.reason : 'no winner';
      throw new DataError(`${p}.sets`, `not a finished, valid match (${why})`);
    }
    const drawId = nullable(raw.drawId, `${p}.drawId`, (v, dp) => {
      const id = reference(v, dp, drawIds, 'draw') as DrawId;
      const draw = draws.get(id);
      if (draw) assertMatchesDraw(draw, teamA, teamB, p);
      return id;
    });

    return {
      id: text(raw.id, `${p}.id`) as MatchId,
      number: count(raw.number, `${p}.number`),
      playedAt: localDateTime(raw.playedAt, `${p}.playedAt`),
      placeId: reference(raw.placeId, `${p}.placeId`, places, 'place') as PlaceId,
      format,
      drawId,
      teamA,
      teamB,
      sets,
      clauseId: nullable(
        raw.clauseId,
        `${p}.clauseId`,
        (v, cp) => reference(v, cp, clauses, 'clause') as ClauseId,
      ),
      note: nullable(raw.note, `${p}.note`, text),
      createdBy: reference(raw.createdBy, `${p}.createdBy`, players, 'player') as PlayerId,
      createdAt: isoTimestamp(raw.createdAt, `${p}.createdAt`),
    };
  });

  assertUnique(
    matches.map((m) => m.number),
    path,
    'number',
  );
  assertUnique(
    matches.flatMap((m) => (m.drawId ? [m.drawId] : [])),
    path,
    'drawId',
  );
  return matches;
}
