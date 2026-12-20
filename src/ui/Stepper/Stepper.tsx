import styles from './Stepper.module.css';

interface StepperProps {
  readonly value: number;
  readonly max: number;
  readonly onChange: (value: number) => void;
  readonly decreaseLabel: string;
  readonly increaseLabel: string;
}

/** − value + with 44 px buttons (design.md Stepper). The value is announced on change. */
export function Stepper({ value, max, onChange, decreaseLabel, increaseLabel }: StepperProps) {
  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.button}
        aria-label={decreaseLabel}
        disabled={value <= 0}
        onClick={() => {
          onChange(value - 1);
        }}
      >
        −
      </button>
      <output className={styles.value} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={styles.button}
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1);
        }}
      >
        +
      </button>
    </div>
  );
}
