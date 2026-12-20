import { AWARD_THRESHOLDS } from '@/config/rules';
import { createLocalRepositories } from '@/data/local/localRepositories';
import { match, player, sets } from '@/test/fixtures';
import { computeAwards } from './awards';

const describeAward = (award: ReturnType<typeof computeAwards>[number]) => {
  switch (award.id) {
    case 'best-duo':
    case 'worst-duo':
      return [award.id, award.duo.players.map((p) => p.name).join('+')];
    case 'decider-king':
      return [award.id, award.record.player.name, award.record.decidersWon];
    case 'losing-streak':
      return [award.id, award.record.player.name, award.length];
  }
};

describe('computeAwards', () => {
  it('matches the agreed mockup on the seed data', async () => {
    const repos = createLocalRepositories();
    const awards = computeAwards(await repos.players.list(), await repos.matches.list());
    expect(awards.map(describeAward)).toEqual([
      ['best-duo', 'Miguel+Álvaro'],
      ['decider-king', 'Álvaro', 2],
      ['worst-duo', 'Miguel+Maxi'],
      ['losing-streak', 'Maxi', 4],
    ]);
  });

  it('shows nothing without enough data', () => {
    const players = [player('a'), player('b'), player('c'), player('d')];
    expect(computeAwards(players, [])).toEqual([]);
    // One straight-sets match: no duo has 2 matches, no third set, no 2-match losing streak.
    const one = [match(['a', 'b'], ['c', 'd'], sets([6, 0], [6, 0]))];
    expect(computeAwards(players, one).map((a) => a.id)).toEqual(['worst-duo']);
  });

  it('respects configured thresholds', () => {
    const players = [player('a'), player('b'), player('c'), player('d')];
    const one = [match(['a', 'b'], ['c', 'd'], sets([6, 0], [6, 0]))];
    const ids = computeAwards(players, one, { ...AWARD_THRESHOLDS, bestDuoMinPlayed: 1 }).map(
      (a) => a.id,
    );
    expect(ids).toContain('best-duo');
  });
});

describe('computeAwards (ties)', () => {
  it('does not shame a pair with the same record as the best pair', () => {
    const players = [player('a'), player('b'), player('c'), player('d')];
    // a+b and c+d each go 1–1 together.
    const tied = [
      match(['a', 'b'], ['c', 'd'], sets([6, 0], [6, 0])),
      match(['a', 'b'], ['c', 'd'], sets([0, 6], [0, 6])),
    ];
    expect(computeAwards(players, tied).map((a) => a.id)).toEqual(['best-duo']);
  });
});
