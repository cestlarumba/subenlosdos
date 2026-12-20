import { Link, type LinkProps } from 'react-router';
import { cx } from '../cx';
import type { ButtonVariant } from './Button';
import styles from './Button.module.css';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  large?: boolean;
}

/** Navigation that looks like a Button (design.md: primary CTAs are links to screens). */
export function ButtonLink({
  variant = 'primary',
  large = false,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cx(styles.button, styles.link, styles[variant], large && styles.large, className)}
      {...props}
    />
  );
}
