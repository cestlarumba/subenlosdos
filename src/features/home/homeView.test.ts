import { labelsById } from '@/domain/labels';
import type { ClauseId, PlayerId, UserId } from '@/domain/types';
import { clause, draw, player } from '@/test/fixtures';
import { greetingName, toPendingDrawView, winkFor } from './homeView';

describe('greetingName', () => {
  const players = [{ ...player('a', 'Ana'), userId: 'u-ana' as UserId }, player('b', 'Bea')];

  it('greets the linked member by name, anyone else as «socio»', () => {
    expect(greetingName('u-ana' as UserId, players)).toBe('Ana');
    expect(greetingName('u-zz' as UserId, players)).toBe('socio');
    expect(greetingName(null, players)).toBe('socio');
  });
});

describe('winkFor', () => {
  const winks = ['uno', 'dos', 'tres'];

  it('keeps one wink all day and moves on the next day', () => {
    const morning = winkFor(new Date(2026, 11, 20, 8), winks);
    expect(winkFor(new Date(2026, 11, 20, 23, 59), winks)).toBe(morning);
    expect(winkFor(new Date(2026, 11, 21, 8), winks)).not.toBe(morning);
  });
});

describe('toPendingDrawView', () => {
  it('names both pairs and the clause', () => {
    const view = toPendingDrawView(
      draw({
        number: 3,
        extras: {
          driveA: 'a' as PlayerId,
          driveB: 'c' as PlayerId,
          server: 'a' as PlayerId,
          clauseId: 'c-pay' as ClauseId,
        },
      }),
      labelsById([
        player('a', 'Ana'),
        player('b', 'Bea'),
        player('c', 'Carla'),
        player('d', 'Dani'),
      ]),
      labelsById([clause('c-pay', 'El que pierde paga')]),
    );
    expect(view).toMatchObject({
      title: 'Sorteo pendiente · decreto nº 3',
      pairs: 'Ana & Bea contra Carla & Dani',
      clause: 'El que pierde paga',
    });
  });
});
