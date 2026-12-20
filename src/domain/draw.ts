/** Helpers for accepted draws (docs/spec.md §4 El Sorteo). */
import type { Draw, Match } from './types';

/** Draws whose result hasn't been recorded yet, oldest first. */
export function pendingDraws(draws: readonly Draw[], matches: readonly Match[]): Draw[] {
  const settled = new Set(matches.map((m) => m.drawId));
  return draws.filter((d) => !settled.has(d.id)).sort((a, b) => a.number - b.number);
}
