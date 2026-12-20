import { copy } from '@/copy/es';
import type { DrawMode } from '@/config/rules';
import type { Player, PlayerId } from '@/domain/types';
import { Chip } from '@/ui/Chip';
import type { DrawSettings } from './drawSettings';
import styles from './DrawPage.module.css';

interface DrawControlsProps {
  readonly settings: DrawSettings;
  readonly modes: readonly DrawMode[];
  readonly players: readonly Player[];
  readonly onMode: (mode: DrawMode) => void;
  readonly onExtras: (on: boolean) => void;
  readonly onToggleManual: (id: PlayerId) => void;
}

export function DrawControls({
  settings,
  modes,
  players,
  onMode,
  onExtras,
  onToggleManual,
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
        <div role="group" aria-label={copy.draw.manualLabel} className={styles.chips}>
          {players.map((p) => (
            <Chip
              key={p.id}
              pressed={settings.manualA.includes(p.id)}
              onClick={() => {
                onToggleManual(p.id);
              }}
            >
              {p.name}
            </Chip>
          ))}
        </div>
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
