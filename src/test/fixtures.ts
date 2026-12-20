/** Small builders for domain test data. */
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
} from '@/domain/types';

export const player = (id: string, name = id): Player => ({
  id: id as PlayerId,
  name,
  userId: null,
  role: 'member',
});

export const TEST_PLACE_ID = 'pl-test' as PlaceId;

export const place = (id: string, name = id, active = true): Place => ({
  id: id as PlaceId,
  name,
  active,
});

export const clause = (id: string, name = id, active = true): Clause => ({
  id: id as ClauseId,
  name,
  active,
});

export const sets = (...scores: [number, number][]): SetScore[] =>
  scores.map(([gamesA, gamesB]) => ({
    gamesA,
    gamesB,
    tiebreak:
      Math.max(gamesA, gamesB) === 7 && Math.min(gamesA, gamesB) === 6
        ? gamesA > gamesB
          ? { pointsA: 7, pointsB: 5 }
          : { pointsA: 5, pointsB: 7 }
        : null,
  }));

let counter = 0;

export function match(
  teamA: [string, string],
  teamB: [string, string],
  setScores: SetScore[],
  overrides: Partial<Match> = {},
): Match {
  counter += 1;
  return {
    id: `m-${String(counter)}` as MatchId,
    number: counter,
    playedAt: '2026-12-01T20:00',
    placeId: TEST_PLACE_ID,
    format: 'full',
    drawId: null,
    teamA: teamA as unknown as Team,
    teamB: teamB as unknown as Team,
    sets: setScores,
    clauseId: null,
    note: null,
    createdBy: teamA[0] as PlayerId,
    createdAt: '2026-12-01T20:00:00Z',
    ...overrides,
  };
}

export function draw(overrides: Partial<Draw> = {}): Draw {
  counter += 1;
  return {
    id: `d-${String(counter)}` as DrawId,
    number: counter,
    mode: 'leastPlayed',
    teamA: ['a', 'b'] as unknown as Team,
    teamB: ['c', 'd'] as unknown as Team,
    extras: null,
    createdBy: 'a' as PlayerId,
    createdAt: '2026-12-01T19:00:00Z',
    ...overrides,
  };
}
