import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Chip.module.css';

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  pressed: boolean;
}

/** Toggle chip for filters. Pressed = navy fill; state is exposed via aria-pressed. */
export function Chip({ pressed, className, type = 'button', ...props }: ChipProps) {
  return (
    <button type={type} aria-pressed={pressed} className={cx(styles.chip, className)} {...props} />
  );
}
