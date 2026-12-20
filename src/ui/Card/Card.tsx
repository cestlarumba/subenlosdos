import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { cx } from '../cx';
import styles from './Card.module.css';

type CardProps<T extends ElementType> = { as?: T } & ComponentPropsWithoutRef<T>;

/** Surface card (design.md: `surface` fill, `rule` border, 16 px radius). */
export function Card<T extends ElementType = 'div'>({ as, className, ...props }: CardProps<T>) {
  const Component: ElementType = as ?? 'div';
  return <Component className={cx(styles.card, className as string | undefined)} {...props} />;
}
