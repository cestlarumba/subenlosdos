import { parsePlayers } from './players';

const valid = (id: string, role = 'member') => ({ id, name: id.toUpperCase(), userId: null, role });

describe('parsePlayers', () => {
  it('accepts valid players and keeps null userIds', () => {
    const players = parsePlayers([valid('a', 'admin'), { ...valid('b'), userId: 'u-b' }]);
    expect(players.map((p) => [p.id, p.role, p.userId])).toEqual([
      ['a', 'admin', null],
      ['b', 'member', 'u-b'],
    ]);
  });

  it('rejects duplicate ids', () => {
    expect(() => parsePlayers([valid('a'), valid('a')])).toThrow(/duplicate id "a"/);
  });

  it('rejects missing names with the path of the bad value', () => {
    expect(() => parsePlayers([{ ...valid('a'), name: '' }])).toThrow(
      'Invalid data at players[0].name: expected a non-empty string',
    );
  });

  it('rejects unknown roles', () => {
    expect(() => parsePlayers([valid('a', 'king')])).toThrow(/players\[0\]\.role/);
  });
});
