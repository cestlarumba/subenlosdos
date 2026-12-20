import { sequence } from '@/test/random';
import { pick, shuffled, weightedPick } from './random';

describe('weightedPick', () => {
  it('maps the roll onto cumulative weights', () => {
    const items = ['a', 'b', 'c'];
    const weights = [1, 2, 1];
    expect(weightedPick(items, weights, sequence(0))).toBe('a');
    expect(weightedPick(items, weights, sequence(0.3))).toBe('b');
    expect(weightedPick(items, weights, sequence(0.74))).toBe('b');
    expect(weightedPick(items, weights, sequence(0.75))).toBe('c');
    expect(weightedPick(items, weights, sequence(0.999))).toBe('c');
  });

  it('throws on an empty list', () => {
    expect(() => weightedPick([], [], sequence(0.5))).toThrow(/no items/);
  });
});

describe('pick / shuffled', () => {
  it('picks with equal odds', () => {
    expect(pick(['a', 'b'], sequence(0.49))).toBe('a');
    expect(pick(['a', 'b'], sequence(0.5))).toBe('b');
  });

  it('keeps or swaps a pair', () => {
    expect(shuffled(['a', 'b'], sequence(0.1))).toEqual(['a', 'b']);
    expect(shuffled(['a', 'b'], sequence(0.9))).toEqual(['b', 'a']);
  });
});
