import type { Random } from '@/domain/random';

/** Deterministic Random: returns the given values in order, then repeats them. */
export function sequence(...values: number[]): Random {
  let i = 0;
  return () => {
    const value = values[i % values.length] ?? 0;
    i += 1;
    return value;
  };
}
