import { copy } from '@/copy/es';
import type { DrawMode } from '@/config/rules';
import type { Slot } from '@/domain/lineup';
import type { Player, PlayerId } from '@/domain/types';
import { LineupPicker } from '@/features/lineup/LineupPicker';
import { Chip } from '@/ui/Chip';
import type { DrawSettings } from './drawSettings';
import styles from './DrawPage.module.css';

interface DrawControlsProps {
  readonly settings: DrawSettings;
  readonly modes: readonly DrawMode[];
  readonly players: readonly Player[];
  readonly onMode: (mode: DrawMode) => void;
  readonly onExtras: (on: boolean) => void;
  readonly onAssign: (slot: Slot, player: PlayerId | null) => void;
}

export function DrawControls({
  settings,
  modes,
  players,
  onMode,
  onExtras,
  onAssign,
}: DrawControlsProps) {
  return (
    <div className={styles.controls}>
      <div role="group" aria-label={copy.draw.modeLabel} className={styles.chips}>
        {modes.map((mode) => (
          <Chip
            key={mode}
            pressed={settings.mode === mode}
            onClick={() => {
              onMode(mode);
            }}
          >
            {copy.draw.modes[mode]}
          </Chip>
        ))}
      </div>

      {settings.mode === 'manual' && (
        <section aria-label={copy.draw.manualLabel} className={styles.lineup}>
          <p className={styles.lineupHint}>{copy.draw.manualPrompt}</p>
          <LineupPicker players={players} lineup={settings.lineup} onAssign={onAssign} showSides />
        </section>
      )}

      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={settings.withExtras}
          onChange={(e) => {
            onExtras(e.target.checked);
          }}
        />
        {copy.draw.extras}
      </label>
    </div>
  );
}
