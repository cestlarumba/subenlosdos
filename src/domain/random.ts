/**
 * Source of randomness, injected so draws are deterministic in tests (docs/spec.md §4).
 * Returns a number in [0, 1), like Math.random.
 */
export type Random = () => number;

/** Reads Math.random at call time, so tests can stub it. */
export const defaultRandom: Random = () => Math.random();

/** One item, each with the given relative weight. Weights must be positive. */
export function weightedPick<T>(
  items: readonly T[],
  weights: readonly number[],
  random: Random,
): T {
  const total = weights.reduce((sum, w) => sum + w, 0);
  let roll = random() * total;
  for (const [i, item] of items.entries()) {
    roll -= weights[i] ?? 0;
    if (roll < 0) return item;
  }
  const last = items.at(-1);
  if (last === undefined) throw new Error('weightedPick: no items');
  return last;
}

export function pick<T>(items: readonly T[], random: Random): T {
  return weightedPick(
    items,
    items.map(() => 1),
    random,
  );
}

/** Returns the pair in random order. */
export function shuffled<T>([first, second]: readonly [T, T], random: Random): [T, T] {
  return random() < 0.5 ? [first, second] : [second, first];
}
