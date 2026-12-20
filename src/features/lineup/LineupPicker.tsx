import { copy } from '@/copy/es';
import type { Lineup, Slot } from '@/domain/lineup';
import type { Player, PlayerId } from '@/domain/types';
import styles from './LineupPicker.module.css';

interface LineupPickerProps {
  readonly players: readonly Player[];
  readonly lineup: Lineup;
  readonly onAssign: (slot: Slot, player: PlayerId | null) => void;
  /** Label slots «Derecha» / «Revés» (El Sorteo) or just number them (Levantar acta). */
  readonly showSides: boolean;
  readonly disabled?: boolean;
}

const PAIRS = [
  { side: 'A', slots: ['driveA', 'backhandA'] },
  { side: 'B', slots: ['driveB', 'backhandB'] },
] as const satisfies readonly { side: 'A' | 'B'; slots: readonly Slot[] }[];

/**
 * Four explicit slots, one select each. Choosing someone already placed swaps the two, so a
 * mis-tap is fixed by choosing again and both pairs are picked the same way.
 */
export function LineupPicker({
  players,
  lineup,
  onAssign,
  showSides,
  disabled = false,
}: LineupPickerProps) {
  const slotName = (slot: Slot, index: number) =>
    showSides
      ? copy.lineup.sides[slot.startsWith('drive') ? 'drive' : 'backhand']
      : copy.lineup.player(index + 1);

  return (
    <div className={styles.pairs}>
      {PAIRS.map(({ side, slots }) => (
        <fieldset key={side} className={styles.pair} disabled={disabled}>
          <legend className={side === 'A' ? styles.pairA : styles.pairB}>
            {copy.draw.pairs[side]}
          </legend>
          {slots.map((slot, index) => (
            <label key={slot} className={styles.slot}>
              <span className={styles.slotName}>{slotName(slot, index)}</span>
              <select
                className={styles.select}
                value={lineup[slot] ?? ''}
                aria-label={copy.lineup.slotLabel(copy.draw.pairs[side], slotName(slot, index))}
                onChange={(e) => {
                  const player = players.find((p) => p.id === e.target.value);
                  onAssign(slot, player?.id ?? null);
                }}
              >
                <option value="">{copy.lineup.prompt}</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
