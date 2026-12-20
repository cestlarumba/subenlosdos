/** What the user chose on El Sorteo, and how that becomes a decree. */
import { DRAW, DRAW_MODES, type DrawMode } from '@/config/rules';
import { pairingFromChoice, rollDecree, type Decree } from '@/domain/draw';
import type { Random } from '@/domain/random';
import type { Clause, Match, PlayerId } from '@/domain/types';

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

/** A fresh decree for these settings, or null while «A dedo» is missing its pairs. */
export function decreeFor(settings: DrawSettings, data: DrawData, random: Random): Decree | null {
  if (settings.mode === 'manual') {
    const pairing = pairingFromChoice(data.players, settings.manualA);
    if (!pairing) return null;
    return rollDecree({ ...data, ...settings, manualPairing: pairing }, random);
  }
  return rollDecree({ ...data, ...settings }, random);
}
