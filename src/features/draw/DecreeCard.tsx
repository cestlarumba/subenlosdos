import type { ReactNode } from 'react';
import { copy } from '@/copy/es';
import { Pill } from '@/ui/Pill';
import { Seal } from '@/ui/Seal';
import type { DecreeView, PairView } from './decreeView';
import styles from './DecreeCard.module.css';

/** Size of the seal next to the signature, in px (design.md: 64). */
const SEAL_SIZE = 64;

function Pair({ pair, tone }: { pair: PairView; tone: 'a' | 'b' }) {
  return (
    <div className={styles.pair}>
      <h3 className={styles[tone]}>{pair.label}</h3>
      <ul className={styles.players}>
        {pair.players.map((p) => (
          <li key={p.name}>
            <span className={styles.player}>{p.name}</span>
            {p.side && <span className={styles.side}>{p.side}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** El Sorteo's "official document": double-ruled card, signed and sealed (design.md). */
export function DecreeCard({ view }: { view: DecreeView }) {
  return (
    <article className={styles.outer} aria-labelledby="decree-title" aria-live="polite">
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 id="decree-title" className={styles.title}>
            {view.title}
          </h2>
          <span className={styles.date}>{view.date}</span>
        </header>
        <p className={styles.preamble}>{copy.draw.preamble}</p>

        <div className={styles.pairs}>
          <Pair pair={view.pairs[0]} tone="a" />
          <Pair pair={view.pairs[1]} tone="b" />
        </div>

        {view.extras && (
          <dl className={styles.rows}>
            <Row label={copy.draw.server}>{view.extras.server}</Row>
            <Row label={copy.draw.sidePick}>{view.extras.sidePick}</Row>
            <Row label={copy.draw.clause}>
              <Pill>{view.extras.clause}</Pill>
            </Row>
          </dl>
        )}

        <footer className={styles.signature}>
          <span>{copy.draw.signed}</span>
          <Seal size={SEAL_SIZE} />
        </footer>
      </div>
    </article>
  );
}
