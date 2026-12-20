/** What the user chose on El Sorteo, and how that becomes a decree. */
import { DRAW, DRAW_MODES, type DrawMode } from '@/config/rules';
import { rollDecree, type Decree, type Pairing } from '@/domain/draw';
import { EMPTY_LINEUP, isComplete, type Lineup } from '@/domain/lineup';
import type { Random } from '@/domain/random';
import type { Clause, PlayerId } from '@/domain/types';

export interface DrawSettings {
  readonly mode: DrawMode;
  readonly withExtras: boolean;
  /** «A dedo»: who the admin put where (pairs and sides). */
  readonly lineup: Lineup;
}

export const initialSettings: DrawSettings = {
  mode: DRAW.defaultMode,
  withExtras: DRAW.extrasByDefault,
  lineup: EMPTY_LINEUP,
};

export interface DrawData {
  readonly players: readonly PlayerId[];
  /** Matches plus pending draws (`drawHistory`). */
  readonly history: readonly Pairing[];
  readonly clauses: readonly Clause[];
}

export const modesFor = (isAdmin: boolean): DrawMode[] =>
  DRAW_MODES.filter((m) => isAdmin || !DRAW.adminOnlyModes.includes(m));

/** A fresh decree for these settings, or null while «A dedo» is missing its pairs. */
export function decreeFor(settings: DrawSettings, data: DrawData, random: Random): Decree | null {
  if (settings.mode === 'manual') {
    if (!isComplete(settings.lineup)) return null;
    return rollDecree({ ...data, ...settings, manualLineup: settings.lineup }, random);
  }
  return rollDecree({ ...data, ...settings }, random);
}
