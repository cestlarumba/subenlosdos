/** Small builders for domain test data. */
import type { Match, MatchId, Player, PlayerId, SetScore, Team } from '@/domain/types';

export const player = (id: string, name = id): Player => ({
  id: id as PlayerId,
  name,
  userId: null,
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
    playedAt: '2026-12-01',
    teamA: teamA as unknown as Team,
    teamB: teamB as unknown as Team,
    sets: setScores,
    clause: null,
    note: null,
    createdBy: teamA[0] as PlayerId,
    createdAt: '2026-12-01T20:00:00Z',
    ...overrides,
  };
}
