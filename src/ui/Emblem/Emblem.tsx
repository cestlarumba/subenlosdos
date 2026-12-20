import emblemUrl from '@assets/brand/logo-transparent.webp';
import { copy } from '@/copy/es';
import styles from './Emblem.module.css';

/** The emblem fills ~61% of the logo image (ring radius 313px of 1024; docs/design.md). */
const EMBLEM_RATIO = 0.61;

interface EmblemProps {
  /** Diameter of the visible emblem in px. */
  size: number;
  /** Decorative when next to the club name; otherwise announced. */
  decorative?: boolean;
}

export function Emblem({ size, decorative = false }: EmblemProps) {
  const imageSize = Math.round(size / EMBLEM_RATIO);
  return (
    <span className={styles.frame} style={{ width: size, height: size }}>
      <img
        className={styles.image}
        src={emblemUrl}
        width={imageSize}
        height={imageSize}
        alt={decorative ? '' : copy.common.emblemAlt}
      />
    </span>
  );
}
