import { draw, match, sets } from '@/test/fixtures';
import type { DrawId } from './types';
import { pendingDraws } from './draw';

describe('pendingDraws', () => {
  it('keeps draws no match points to, oldest first', () => {
    const first = draw({ id: 'd-1' as DrawId, number: 1 });
    const second = draw({ id: 'd-2' as DrawId, number: 2 });
    const third = draw({ id: 'd-3' as DrawId, number: 3 });
    const settled = match(['a', 'b'], ['c', 'd'], sets([6, 4], [6, 4]), { drawId: second.id });
    const manual = match(['a', 'b'], ['c', 'd'], sets([6, 4], [6, 4]));

    expect(pendingDraws([third, second, first], [settled, manual])).toEqual([first, third]);
  });
});
