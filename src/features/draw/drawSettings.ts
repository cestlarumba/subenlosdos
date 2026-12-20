/** What the user chose on El Sorteo, and how that becomes a decree. */
import { DRAW, DRAW_MODES, type DrawMode } from '@/config/rules';
import { rollDecree, type Decree, type Pairing } from '@/domain/draw';
import type { Random } from '@/domain/random';
import type { Clause, Match, PlayerId, Team } from '@/domain/types';

export interface DrawSettings {
  readonly mode: DrawMode;
  readonly withExtras: boolean;
  /** «A dedo»: the players chosen for Pareja A (0–2). */
  readonly manualA: readonly PlayerId[];
}

export const initialSettings: DrawSettings = {
  mode: DRAW.defaultMode,
  withExtras: DRAW.extrasByDefault,
  manualA: [],
};

export interface DrawData {
  readonly players: readonly PlayerId[];
  readonly matches: readonly Match[];
  readonly clauses: readonly Clause[];
}

export const modesFor = (isAdmin: boolean): DrawMode[] =>
  DRAW_MODES.filter((m) => isAdmin || !DRAW.adminOnlyModes.includes(m));

/** Pairs from the manual choice, once two players are marked for Pareja A. */
export function manualPairing(players: readonly PlayerId[], chosen: readonly PlayerId[]) {
  if (chosen.length !== 2) return null;
  const rest = players.filter((id) => !chosen.includes(id));
  return { teamA: chosen as unknown as Team, teamB: rest as unknown as Team } satisfies Pairing;
}

/** Toggles a player in the manual Pareja A, keeping at most two (the newest two). */
export function toggleManual(chosen: readonly PlayerId[], id: PlayerId): PlayerId[] {
  if (chosen.includes(id)) return chosen.filter((c) => c !== id);
  return [...chosen, id].slice(-2);
}

/** A fresh decree for these settings, or null while «A dedo» is missing its pairs. */
export function decreeFor(settings: DrawSettings, data: DrawData, random: Random): Decree | null {
  if (settings.mode === 'manual') {
    const pairing = manualPairing(data.players, settings.manualA);
    if (!pairing) return null;
    return rollDecree({ ...data, ...settings, manualPairing: pairing }, random);
  }
  return rollDecree({ ...data, ...settings }, random);
}
