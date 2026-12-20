import sealUrl from '@assets/brand/seal-transparent.webp';
import styles from './Seal.module.css';

/** The club's wax seal (docs/design.md), slightly rotated. Decorative: the text says it all. */
export function Seal({ size }: { size: number }) {
  return <img className={styles.seal} src={sealUrl} width={size} height={size} alt="" />;
}
